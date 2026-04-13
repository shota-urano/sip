"use client";

import { useApp } from "@/context/AppContext";
import { BadgeCard } from "@/components/BadgeCard";

export default function BadgesPage() {
  const { allBadges, data } = useApp();
  const earnedCount = data.badges.length;

  return (
    <div className="flex flex-col gap-4 pt-8 px-4">
      <div>
        <h1 className="text-xl font-bold text-slate-800">バッジ</h1>
        <p className="text-sm text-slate-500 mt-1">
          {earnedCount} / {allBadges.length} 獲得
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {allBadges.map((badge) => (
          <BadgeCard key={badge.id} {...badge} />
        ))}
      </div>
    </div>
  );
}
