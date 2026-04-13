"use client";

import { useEffect, useRef, useCallback } from "react";
import {
  registerServiceWorker,
  requestNotificationPermission,
  isActiveTime,
  sendNotification,
} from "@/lib/notifications";
import type { Settings } from "@/types";

export function useNotification(settings: Settings) {
  const swRef = useRef<ServiceWorkerRegistration | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    registerServiceWorker().then((reg) => {
      swRef.current = reg;
    });
  }, []);

  const startSchedule = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    const ms = settings.notificationInterval * 60 * 1000;
    intervalRef.current = setInterval(() => {
      if (swRef.current && isActiveTime(settings)) {
        sendNotification(swRef.current);
      }
    }, ms);
  }, [settings]);

  const stopSchedule = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const enableNotification = useCallback(async (): Promise<boolean> => {
    const permission = await requestNotificationPermission();
    if (permission !== "granted") return false;
    startSchedule();
    return true;
  }, [startSchedule]);

  useEffect(() => {
    if (settings.notificationEnabled) {
      startSchedule();
    } else {
      stopSchedule();
    }
    return () => stopSchedule();
  }, [settings.notificationEnabled, settings.notificationInterval, startSchedule, stopSchedule]);

  return { enableNotification, stopSchedule };
}
