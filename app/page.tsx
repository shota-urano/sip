"use client";

import { useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { WaterTank } from "@/components/WaterTank";
import { StreakBar } from "@/components/StreakBar";
import { useToast } from "@/hooks/use-toast";
import { formatTime } from "@/lib/date";
import { Undo2 } from "lucide-react";
import { BADGE_DEFINITIONS } from "@/lib/badges";

export default function HomePage() {
  const { canUndo, lastLog, undoLastLog, newlyEarnedBadges, clearNewlyEarned } = useApp();
  const { toast } = useToast();

  useEffect(() => {
    if (newlyEarnedBadges.length === 0) return;
    newlyEarnedBadges.forEach((id) => {
      const badge = BADGE_DEFINITIONS.find((b) => b.id === id);
      if (badge) {
        toast({
          title: `${badge.icon} バッジ獲得！`,
          description: badge.name,
          duration: 4000,
        });
      }
    });
    clearNewlyEarned();
  }, [newlyEarnedBadges, clearNewlyEarned, toast]);

  return (
    <div className="flex flex-col items-center gap-6 pt-8 px-4">
      <h1 className="text-2xl font-bold text-sky-600 tracking-tight">Sip 💧</h1>

      <StreakBar />

      <WaterTank />

      {canUndo && lastLog && (
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
          <span className="text-xs text-slate-500">
            最後: {formatTime(lastLog.timestamp)} {lastLog.amount}ml
          </span>
          <button
            onClick={undoLastLog}
            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium"
            aria-label="最後の記録を取り消す"
          >
            <Undo2 size={14} />
            取り消す
          </button>
        </div>
      )}
    </div>
  );
}
