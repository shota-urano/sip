import type { DailyRecord } from "@/types";

export const today = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

export const yesterday = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

export const isTodayGoalMet = (
  records: DailyRecord[],
  dailyGoal: number
): boolean => {
  const rec = records.find((r) => r.date === today());
  return (rec?.amount ?? 0) >= dailyGoal;
};

export interface LevelInfo {
  level: number;
  name: string;
  icon: string;
}

export const getLevel = (totalAmount: number): LevelInfo => {
  if (totalAmount >= 200_000) return { level: 4, name: "海", icon: "🌊" };
  if (totalAmount >= 50_000) return { level: 3, name: "湖", icon: "🏞️" };
  if (totalAmount >= 10_000) return { level: 2, name: "川", icon: "🏞️" };
  return { level: 1, name: "雫", icon: "💧" };
};

export const formatTime = (timestamp: number): string => {
  const d = new Date(timestamp);
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
};
