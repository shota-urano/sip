import type { Settings } from "@/types";

export const registerServiceWorker = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!("serviceWorker" in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register("/sw.js");
    return reg;
  } catch {
    return null;
  }
};

export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!("Notification" in window)) return "denied";
  return Notification.requestPermission();
};

export const isActiveTime = (settings: Settings): boolean => {
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = (now.getDay() + 6) % 7;

  const { start, end } = settings.activeHours;
  const inHour = hour >= start && hour < end;
  const inDay = settings.activeDays.includes(dayOfWeek);

  return inHour && inDay;
};

export const sendNotification = (reg: ServiceWorkerRegistration): void => {
  if (reg.active) {
    reg.active.postMessage({ type: "SHOW_NOTIFICATION" });
  }
};
