import { HeatmapCalendar } from "@/components/HeatmapCalendar";
import { WeeklyChart } from "@/components/WeeklyChart";

export default function HistoryPage() {
  return (
    <div className="flex flex-col gap-4 pt-8 px-4">
      <h1 className="text-xl font-bold text-slate-800">履歴</h1>
      <WeeklyChart />
      <HeatmapCalendar />
    </div>
  );
}
