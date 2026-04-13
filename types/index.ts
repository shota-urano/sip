export interface LogEntry {
  timestamp: number; // Unix time (ms)
  amount: number; // ml
}

export interface DailyRecord {
  date: string; // "YYYY-MM-DD"
  amount: number; // 合計摂取量（ml）
  logs: LogEntry[];
}

export interface Settings {
  dailyGoal: number; // 目標量（ml）, default: 2000
  cupSizes: number[]; // コップサイズ（ml）, default: [200, 350, 500]
  notificationInterval: number; // 通知間隔（分）: 30 | 60 | 120
  activeHours: {
    start: number; // 開始時刻（0-23）
    end: number; // 終了時刻（0-23）
  };
  activeDays: number[]; // 通知する曜日（0=月, 6=日）
  notificationEnabled: boolean;
}

export interface Streak {
  current: number; // 現在の連続日数
  longest: number; // 最長連続日数
  lastDate: string; // 最終達成日 "YYYY-MM-DD"
}

export interface AppData {
  settings: Settings;
  records: DailyRecord[];
  badges: string[]; // 獲得済みバッジID
  streak: Streak;
  totalAmount: number; // 累計摂取量（ml）
}
