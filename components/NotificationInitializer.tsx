"use client";

import { useApp } from "@/context/AppContext";
import { useNotification } from "@/hooks/useNotification";

/**
 * アプリ全体で通知スケジュールを維持するためのヘルパーコンポーネント。
 * layout.tsx にマウントすることでどのページにいてもスケジュールが動き続ける。
 * UIを何もレンダリングしない。
 */
export function NotificationInitializer() {
  const { data } = useApp();
  useNotification(data.settings);
  return null;
}
