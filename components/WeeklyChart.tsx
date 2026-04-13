"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { useApp } from "@/context/AppContext";

export function WeeklyChart() {
  const { data } = useApp();

  const now = new Date();
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - i));
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = ["日", "月", "火", "水", "木", "金", "土"][d.getDay()];
    const record = data.records.find((r) => r.date === dateStr);
    return {
      label,
      amount: record?.amount ?? 0,
    };
  });

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <h2 className="text-base font-semibold text-slate-700 mb-3">過去7日間</h2>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={last7} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} unit="ml" />
          <Tooltip
            formatter={(value: number) => [`${value}ml`, "摂取量"]}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <ReferenceLine y={data.settings.dailyGoal} stroke="#38bdf8" strokeDasharray="4 2" />
          <Bar dataKey="amount" fill="#38bdf8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
