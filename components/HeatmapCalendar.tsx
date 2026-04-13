"use client";

import { useApp } from "@/context/AppContext";

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return (new Date(year, month, 1).getDay() + 6) % 7;
}

export function HeatmapCalendar() {
  const { data } = useApp();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const monthStr = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthLabel = `${year}年${month + 1}月`;
  const weekLabels = ["月", "火", "水", "木", "金", "土", "日"];

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <h2 className="text-base font-semibold text-slate-700 mb-3">{monthLabel}</h2>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekLabels.map((d) => (
          <div key={d} className="text-center text-[10px] text-slate-400 font-medium">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${monthStr}-${String(day).padStart(2, "0")}`;
          const record = data.records.find((r) => r.date === dateStr);
          const met = (record?.amount ?? 0) >= data.settings.dailyGoal;
          const isToday = dateStr === `${year}-${String(month + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

          return (
            <div
              key={day}
              title={record ? `${record.amount}ml` : "記録なし"}
              className={`aspect-square rounded-md flex items-center justify-center text-xs font-medium transition-colors
                ${met ? "bg-sky-400 text-white" : "bg-slate-100 text-slate-500"}
                ${isToday ? "ring-2 ring-sky-500 ring-offset-1" : ""}
              `}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
