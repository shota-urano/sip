interface BadgeCardProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
}

export function BadgeCard({ name, description, icon, earned }: BadgeCardProps) {
  return (
    <div
      className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${
        earned
          ? "bg-white border-sky-200 shadow-sm"
          : "bg-slate-50 border-slate-100 opacity-50 grayscale"
      }`}
    >
      <span className="text-3xl">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className={`font-semibold text-sm ${earned ? "text-slate-800" : "text-slate-400"}`}>
          {name}
        </p>
        <p className="text-xs text-slate-500 truncate">{description}</p>
      </div>
      {earned && (
        <span className="text-sky-400 text-lg">✓</span>
      )}
    </div>
  );
}
