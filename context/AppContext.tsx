"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { storage } from "@/lib/storage";
import { today, yesterday, getLevel, type LevelInfo } from "@/lib/date";
import { getNewBadges, BADGE_DEFINITIONS } from "@/lib/badges";
import type { AppData, LogEntry } from "@/types";

const UNDO_TIMEOUT_MS = 5 * 60 * 1000;

interface AppContextValue {
  isLoaded: boolean;
  data: AppData;
  todayAmount: number;
  dailyGoal: number;
  progressPercent: number;
  lastLog: LogEntry | null;
  canUndo: boolean;
  streak: { current: number; longest: number };
  level: LevelInfo;
  newlyEarnedBadges: string[];
  allBadges: Array<BadgeDefinition & { earned: boolean }>;
  addLog: (amount: number) => void;
  undoLastLog: () => void;
  clearNewlyEarned: () => void;
  updateSettings: (patch: Partial<AppData["settings"]>) => void;
}

interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

function calcStreak(data: AppData): AppData {
  const todayStr = today();
  const yesterdayStr = yesterday();
  const { streak, records, settings } = data;

  const todayRec = records.find((r) => r.date === todayStr);
  const todayMet = (todayRec?.amount ?? 0) >= settings.dailyGoal;

  if (streak.lastDate === todayStr || !todayMet) return data;

  const newCurrent =
    streak.lastDate === yesterdayStr ? streak.current + 1 : 1;
  const newLongest = Math.max(streak.longest, newCurrent);

  return {
    ...data,
    streak: { current: newCurrent, longest: newLongest, lastDate: todayStr },
  };
}

function checkStreakReset(data: AppData): AppData {
  const todayStr = today();
  const yesterdayStr = yesterday();
  const { streak } = data;
  if (!streak.lastDate) return data;
  if (streak.lastDate === todayStr || streak.lastDate === yesterdayStr) return data;
  return { ...data, streak: { ...streak, current: 0 } };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<AppData | null>(null);
  const [lastLog, setLastLog] = useState<LogEntry | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<string[]>([]);

  useEffect(() => {
    const loaded = storage.get();
    const reset = checkStreakReset(loaded);
    setDataState(reset);
    if (reset !== loaded) storage.set(reset);
  }, []);

  const save = useCallback((newData: AppData) => {
    storage.set(newData);
    setDataState(newData);
  }, []);

  const addLog = useCallback(
    (amount: number) => {
      if (!data) return;
      const todayStr = today();
      const entry: LogEntry = { timestamp: Date.now(), amount };
      const existing = data.records.find((r) => r.date === todayStr);
      const updatedRecord = existing
        ? { ...existing, amount: existing.amount + amount, logs: [...existing.logs, entry] }
        : { date: todayStr, amount, logs: [entry] };
      const newRecords = existing
        ? data.records.map((r) => (r.date === todayStr ? updatedRecord : r))
        : [...data.records, updatedRecord];

      let newData: AppData = {
        ...data,
        records: newRecords,
        totalAmount: data.totalAmount + amount,
      };

      newData = calcStreak(newData);

      const newBadges = getNewBadges(newData, newData.badges);
      if (newBadges.length > 0) {
        newData = { ...newData, badges: [...newData.badges, ...newBadges] };
        setNewlyEarnedBadges(newBadges);
      }

      save(newData);
      setLastLog(entry);
      setCanUndo(true);

      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      undoTimerRef.current = setTimeout(() => setCanUndo(false), UNDO_TIMEOUT_MS);
    },
    [data, save]
  );

  const undoLastLog = useCallback(() => {
    if (!data || !lastLog || !canUndo) return;
    const todayStr = today();
    const todayRecord = data.records.find((r) => r.date === todayStr);
    if (!todayRecord) return;

    const newLogs = todayRecord.logs.filter((l) => l.timestamp !== lastLog.timestamp);
    const newAmount = newLogs.reduce((sum, l) => sum + l.amount, 0);
    const newRecords =
      newLogs.length === 0
        ? data.records.filter((r) => r.date !== todayStr)
        : data.records.map((r) =>
            r.date === todayStr ? { ...r, logs: newLogs, amount: newAmount } : r
          );

    const newData: AppData = {
      ...data,
      records: newRecords,
      totalAmount: Math.max(0, data.totalAmount - lastLog.amount),
    };

    save(newData);
    setLastLog(null);
    setCanUndo(false);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
  }, [data, lastLog, canUndo, save]);

  const clearNewlyEarned = useCallback(() => setNewlyEarnedBadges([]), []);

  const updateSettings = useCallback(
    (patch: Partial<AppData["settings"]>) => {
      if (!data) return;
      save({ ...data, settings: { ...data.settings, ...patch } });
    },
    [data, save]
  );

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-sky-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const todayRecord = data.records.find((r) => r.date === today());
  const todayAmount = todayRecord?.amount ?? 0;
  const dailyGoal = data.settings.dailyGoal;
  const progressPercent = Math.min(100, Math.round((todayAmount / dailyGoal) * 100));

  const allBadges = BADGE_DEFINITIONS.map((def) => ({
    ...def,
    earned: data.badges.includes(def.id),
  }));

  return (
    <AppContext.Provider
      value={{
        isLoaded: true,
        data,
        todayAmount,
        dailyGoal,
        progressPercent,
        lastLog,
        canUndo,
        streak: { current: data.streak.current, longest: data.streak.longest },
        level: getLevel(data.totalAmount),
        newlyEarnedBadges,
        allBadges,
        addLog,
        undoLastLog,
        clearNewlyEarned,
        updateSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
