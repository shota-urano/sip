import { describe, it, expect } from "bun:test";
import { evaluateBadges, getNewBadges, BADGE_DEFINITIONS } from "./badges";
import type { AppData } from "@/types";
import { today, yesterday } from "./date";

const baseData: AppData = {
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

describe("evaluateBadges()", () => {
  it("記録がないとき空配列を返す", () => {
    expect(evaluateBadges(baseData)).toEqual([]);
  });

  it("初回記録で 'first_drop' バッジを返す", () => {
    const data: AppData = {
      ...baseData,
      records: [{ date: today(), amount: 200, logs: [{ timestamp: Date.now(), amount: 200 }] }],
      totalAmount: 200,
    };
    expect(evaluateBadges(data)).toContain("first_drop");
  });

  it("今日の目標達成で 'goal_achieved' バッジを返す", () => {
    const data: AppData = {
      ...baseData,
      records: [{ date: today(), amount: 2000, logs: [{ timestamp: Date.now(), amount: 2000 }] }],
      totalAmount: 2000,
    };
    expect(evaluateBadges(data)).toContain("goal_achieved");
  });

  it("streak.current >= 3 で 'streak_3' バッジを返す", () => {
    const data: AppData = {
      ...baseData,
      records: [{ date: today(), amount: 2000, logs: [{ timestamp: Date.now(), amount: 2000 }] }],
      streak: { current: 3, longest: 3, lastDate: today() },
      totalAmount: 2000,
    };
    expect(evaluateBadges(data)).toContain("streak_3");
  });

  it("累計100L以上で 'water_master' バッジを返す", () => {
    const data: AppData = {
      ...baseData,
      totalAmount: 100_000,
    };
    expect(evaluateBadges(data)).toContain("water_master");
  });
});

describe("getNewBadges()", () => {
  it("既に獲得済みのバッジを除外する", () => {
    const data: AppData = {
      ...baseData,
      records: [{ date: today(), amount: 200, logs: [{ timestamp: Date.now(), amount: 200 }] }],
      totalAmount: 200,
    };
    const alreadyEarned = ["first_drop"];
    expect(getNewBadges(data, alreadyEarned)).not.toContain("first_drop");
  });
});

describe("BADGE_DEFINITIONS", () => {
  it("9個のバッジが定義されている", () => {
    expect(BADGE_DEFINITIONS).toHaveLength(9);
  });
});
