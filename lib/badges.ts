import type { AppData } from "@/types";
import { today, isTodayGoalMet } from "./date";

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  evaluate: (data: AppData) => boolean;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first_drop",
    name: "最初の一滴",
    description: "初めて記録する",
    icon: "💧",
    evaluate: (data) => data.records.some((r) => r.logs.length > 0),
  },
  {
    id: "goal_achieved",
    name: "目標達成",
    description: "1日の目標を達成する",
    icon: "🎯",
    evaluate: (data) => isTodayGoalMet(data.records, data.settings.dailyGoal),
  },
  {
    id: "streak_3",
    name: "3日坊主を超えて",
    description: "3日連続達成",
    icon: "🔥",
    evaluate: (data) => data.streak.current >= 3,
  },
  {
    id: "streak_7",
    name: "1週間チャンピオン",
    description: "7日連続達成",
    icon: "🏆",
    evaluate: (data) => data.streak.current >= 7,
  },
  {
    id: "streak_30",
    name: "月間マスター",
    description: "30日連続達成",
    icon: "👑",
    evaluate: (data) => data.streak.current >= 30,
  },
  {
    id: "early_bird",
    name: "早起きの鳥",
    description: "朝9時前に記録する",
    icon: "🌅",
    evaluate: (data) => {
      const todayRec = data.records.find((r) => r.date === today());
      return (
        todayRec?.logs.some((l) => new Date(l.timestamp).getHours() < 9) ??
        false
      );
    },
  },
  {
    id: "night_guard",
    name: "夜の守り人",
    description: "夜22時以降に記録する",
    icon: "🌙",
    evaluate: (data) => {
      const todayRec = data.records.find((r) => r.date === today());
      return (
        todayRec?.logs.some((l) => new Date(l.timestamp).getHours() >= 22) ??
        false
      );
    },
  },
  {
    id: "perfect_week",
    name: "パーフェクトウィーク",
    description: "1週間すべて目標達成",
    icon: "⭐",
    evaluate: (data) => {
      const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      });
      return dates.every((date) => {
        const rec = data.records.find((r) => r.date === date);
        return (rec?.amount ?? 0) >= data.settings.dailyGoal;
      });
    },
  },
  {
    id: "water_master",
    name: "水の支配者",
    description: "累計100L達成",
    icon: "🌊",
    evaluate: (data) => data.totalAmount >= 100_000,
  },
];

export const evaluateBadges = (data: AppData): string[] => {
  return BADGE_DEFINITIONS.filter((b) => b.evaluate(data)).map((b) => b.id);
};

export const getNewBadges = (data: AppData, alreadyEarned: string[]): string[] => {
  return evaluateBadges(data).filter((id) => !alreadyEarned.includes(id));
};
