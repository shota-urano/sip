"use client";

import { useCallback } from "react";
import { useApp } from "@/context/AppContext";
import { useToast } from "@/hooks/use-toast";

function getTankColor(percent: number): string {
  if (percent >= 100) return "from-blue-700 to-blue-600";
  if (percent >= 50) return "from-blue-500 to-blue-400";
  return "from-sky-400 to-sky-300";
}

export function WaterTank() {
  const { progressPercent, todayAmount, dailyGoal, data, addLog } = useApp();
  const { toast } = useToast();

  const handleTap = useCallback(() => {
    const defaultSize = data.settings.cupSizes[0] ?? 200;
    addLog(defaultSize);
    toast({
      description: `+${defaultSize}ml 記録しました`,
      duration: 2000,
    });
  }, [data.settings.cupSizes, addLog, toast]);

  const fillHeight = `${progressPercent}%`;
  const colorClass = getTankColor(progressPercent);

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={handleTap}
        className="relative w-48 h-64 rounded-2xl overflow-hidden border-4 border-sky-200 bg-sky-50 shadow-lg active:scale-95 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        aria-label={`水を記録する（${data.settings.cupSizes[0] ?? 200}ml）`}
      >
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${colorClass} transition-all duration-300 ease-out`}
          style={{ height: fillHeight }}
        >
          <div
            className="wave-animate absolute -top-4 left-0 w-[200%] h-8 opacity-60"
            style={{
              background:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120'%3E%3Cpath d='M0,60 C150,100 350,0 600,60 C850,120 1050,20 1200,60 L1200,120 L0,120 Z' fill='%23ffffff33'/%3E%3C/svg%3E\") repeat-x",
              backgroundSize: "600px 32px",
            }}
          />
          <div
            className="wave-animate-slow absolute -top-3 left-0 w-[200%] h-6 opacity-40"
            style={{
              background:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 120'%3E%3Cpath d='M0,60 C200,20 400,100 600,60 C800,20 1000,100 1200,60 L1200,120 L0,120 Z' fill='%23ffffff44'/%3E%3C/svg%3E\") repeat-x",
              backgroundSize: "600px 24px",
            }}
          />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-slate-700 drop-shadow-sm">
            {progressPercent}%
          </span>
          <span className="text-sm text-slate-600 drop-shadow-sm">
            {todayAmount}ml / {dailyGoal}ml
          </span>
        </div>

        {progressPercent >= 100 && (
          <div className="absolute inset-0 flex items-center justify-center bg-blue-600/20 pointer-events-none">
            <span className="text-4xl animate-bounce">🎉</span>
          </div>
        )}
      </button>

      <div className="flex gap-2">
        {data.settings.cupSizes.map((size) => (
          <button
            key={size}
            onClick={() => {
              addLog(size);
              toast({ description: `+${size}ml 記録しました`, duration: 2000 });
            }}
            className="px-3 py-1.5 text-sm font-medium bg-white border border-sky-200 rounded-full text-sky-600 hover:bg-sky-50 active:scale-95 transition-all"
          >
            {size}ml
          </button>
        ))}
      </div>

      <p className="text-xs text-slate-400">タンクをタップして記録</p>
    </div>
  );
}
