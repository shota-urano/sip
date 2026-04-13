import { describe, it, expect, beforeAll } from "bun:test";
import { today, yesterday, isTodayGoalMet, getLevel, formatTime } from "./date";
import type { DailyRecord } from "@/types";

describe("today()", () => {
  it("YYYY-MM-DD形式を返す", () => {
    const result = today();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("今日の日付を返す", () => {
    const d = new Date();
    const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    expect(today()).toBe(expected);
  });
});

describe("yesterday()", () => {
  it("YYYY-MM-DD形式を返す", () => {
    expect(yesterday()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("今日の1日前を返す", () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const expected = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    expect(yesterday()).toBe(expected);
  });
});

describe("isTodayGoalMet()", () => {
  it("今日の記録が目標以上のときtrueを返す", () => {
    const records: DailyRecord[] = [
      { date: today(), amount: 2000, logs: [] },
    ];
    expect(isTodayGoalMet(records, 2000)).toBe(true);
  });

  it("今日の記録が目標未満のときfalseを返す", () => {
    const records: DailyRecord[] = [
      { date: today(), amount: 1999, logs: [] },
    ];
    expect(isTodayGoalMet(records, 2000)).toBe(false);
  });

  it("今日の記録がないときfalseを返す", () => {
    expect(isTodayGoalMet([], 2000)).toBe(false);
  });
});

describe("getLevel()", () => {
  it("0mlはレベル1（雫）", () => {
    const { level, name } = getLevel(0);
    expect(level).toBe(1);
    expect(name).toBe("雫");
  });

  it("10000mlはレベル2（川）", () => {
    const { level, name } = getLevel(10_000);
    expect(level).toBe(2);
    expect(name).toBe("川");
  });

  it("50000mlはレベル3（湖）", () => {
    const { level, name } = getLevel(50_000);
    expect(level).toBe(3);
    expect(name).toBe("湖");
  });

  it("200000mlはレベル4（海）", () => {
    const { level, name } = getLevel(200_000);
    expect(level).toBe(4);
    expect(name).toBe("海");
  });
});

describe("formatTime()", () => {
  it("ゼロ埋めした HH:MM を返す", () => {
    const ts = new Date(2026, 0, 1, 9, 5).getTime();
    expect(formatTime(ts)).toBe("09:05");
  });
});
