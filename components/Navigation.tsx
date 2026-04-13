"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, History, Award, Settings } from "lucide-react";

const tabs = [
  { href: "/", icon: Home, label: "ホーム" },
  { href: "/history", icon: History, label: "履歴" },
  { href: "/badges", icon: Award, label: "バッジ" },
  { href: "/settings", icon: Settings, label: "設定" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-pb">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-4">
        {tabs.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 min-w-[4rem] py-2 rounded-xl transition-colors ${
                active
                  ? "text-sky-500"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
