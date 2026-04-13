"use client";

import { useApp } from "@/context/AppContext";
import { requestNotificationPermission } from "@/lib/notifications";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

const INTERVAL_OPTIONS = [
  { label: "30分", value: 30 },
  { label: "1時間", value: 60 },
  { label: "2時間", value: 120 },
];

const GOAL_OPTIONS = [1500, 2000, 2500, 3000];

const CUP_PRESETS = [100, 150, 200, 350, 500];

const DAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"];

export default function SettingsPage() {
  const { data, updateSettings } = useApp();
  const { toast } = useToast();

  const settings = data.settings;

  const handleNotificationToggle = async (checked: boolean) => {
    if (checked) {
      const permission = await requestNotificationPermission();
      if (permission !== "granted") {
        toast({
          title: "通知が拒否されました",
          description: "ブラウザの設定から通知を許可してください。",
          variant: "destructive",
          duration: 5000,
        });
        return;
      }
    }
    updateSettings({ notificationEnabled: checked });
  };

  const toggleDay = (day: number) => {
    const current = settings.activeDays;
    const newDays = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort();
    updateSettings({ activeDays: newDays });
  };

  return (
    <div className="flex flex-col gap-6 pt-8 px-4">
      <h1 className="text-xl font-bold text-slate-800">設定</h1>

      <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-slate-600 mb-3">1日の目標</h2>
        <div className="flex gap-2 flex-wrap">
          {GOAL_OPTIONS.map((g) => (
            <button
              key={g}
              onClick={() => updateSettings({ dailyGoal: g })}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                settings.dailyGoal === g
                  ? "bg-sky-500 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {g}ml
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <h2 className="text-sm font-semibold text-slate-600 mb-3">コップサイズ</h2>
        <div className="flex gap-2 flex-wrap">
          {CUP_PRESETS.map((size) => {
            const selected = settings.cupSizes.includes(size);
            return (
              <button
                key={size}
                onClick={() => {
                  const newSizes = selected
                    ? settings.cupSizes.filter((s) => s !== size)
                    : [...settings.cupSizes, size].sort((a, b) => a - b);
                  if (newSizes.length === 0) return;
                  updateSettings({ cupSizes: newSizes });
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selected
                    ? "bg-sky-500 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {size}ml
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-600">通知</h2>
          <Switch
            checked={settings.notificationEnabled}
            onCheckedChange={handleNotificationToggle}
            aria-label="通知のON/OFF"
          />
        </div>

        {settings.notificationEnabled && (
          <>
            <div>
              <p className="text-xs text-slate-500 mb-2">通知間隔</p>
              <div className="flex gap-2">
                {INTERVAL_OPTIONS.map(({ label, value }) => (
                  <button
                    key={value}
                    onClick={() => updateSettings({ notificationInterval: value })}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                      settings.notificationInterval === value
                        ? "bg-sky-500 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500 mb-2">
                通知時間帯: {settings.activeHours.start}:00 〜 {settings.activeHours.end}:00
              </p>
              <div className="flex gap-3 text-xs text-slate-600">
                <label className="flex items-center gap-1">
                  開始:
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={settings.activeHours.start}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (isNaN(value) || value < 0 || value > 23) return;
                      if (value >= settings.activeHours.end) return;
                      updateSettings({
                        activeHours: { ...settings.activeHours, start: value },
                      });
                    }}
                    className="w-12 border rounded px-1 py-0.5 text-center"
                  />
                  時
                </label>
                <label className="flex items-center gap-1">
                  終了:
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={settings.activeHours.end}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (isNaN(value) || value < 0 || value > 23) return;
                      if (value <= settings.activeHours.start) return;
                      updateSettings({
                        activeHours: { ...settings.activeHours, end: value },
                      });
                    }}
                    className="w-12 border rounded px-1 py-0.5 text-center"
                  />
                  時
                </label>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500 mb-2">通知する曜日</p>
              <div className="flex gap-1.5">
                {DAY_LABELS.map((label, i) => (
                  <button
                    key={i}
                    onClick={() => toggleDay(i)}
                    className={`w-9 h-9 rounded-full text-xs font-medium transition-colors ${
                      settings.activeDays.includes(i)
                        ? "bg-sky-500 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
