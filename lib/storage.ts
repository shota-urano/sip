import type { AppData } from "@/types";

const STORAGE_KEY = "sip_app_data";

export const defaultAppData: AppData = {
  settings: {
    dailyGoal: 2000,
    cupSizes: [200, 350, 500],
    notificationInterval: 60,
    activeHours: { start: 9, end: 18 },
    activeDays: [0, 1, 2, 3, 4],
    notificationEnabled: false,
  },
  records: [],
  badges: [],
  streak: { current: 0, longest: 0, lastDate: "" },
  totalAmount: 0,
};

export const storage = {
  get: (): AppData => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultAppData;
      const parsed = JSON.parse(raw);
      return {
        ...defaultAppData,
        ...parsed,
        settings: { ...defaultAppData.settings, ...(parsed?.settings ?? {}) },
        streak: { ...defaultAppData.streak, ...(parsed?.streak ?? {}) },
      } as AppData;
    } catch {
      return defaultAppData;
    }
  },
  set: (data: AppData): void => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // LocalStorage unavailable (private browsing quota exceeded etc.)
    }
  },
  clear: (): void => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  },
};
