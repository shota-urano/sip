"use client";

import { useApp } from "@/context/AppContext";

export function StreakBar() {
  const { streak, level } = useApp();

  return (
    <div className="flex items-center justify-center gap-4 text-sm text-slate-600">
      <div className="flex items-center gap-1">
        <span>🔥</span>
        <span className="font-semibold">{streak.current}日連続</span>
      </div>
      <div className="w-px h-4 bg-slate-200" />
      <div className="flex items-center gap-1">
        <span>{level.icon}</span>
        <span>
          Lv.{level.level} {level.name}
        </span>
      </div>
    </div>
  );
}
