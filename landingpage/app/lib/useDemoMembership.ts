"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { PaidPlanTitle } from "@/app/lib/data";

export type Purchase = {
  title: PaidPlanTitle;
  days: number;
  price: string;
  method: string;
};

export type Membership = Purchase & {
  expiresAt: number;
};

const STORAGE_KEY = "solvzie.fess:demo-membership";
const CHANGE_EVENT = "solvzie:demo-membership-change";
const DAY_MS = 86_400_000;

let cachedRaw: string | null = null;
let cachedValue: Membership | null = null;

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

function readMembership(): Membership | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedValue = null;
      return null;
    }
    if (raw === cachedRaw && cachedValue) {
      if (cachedValue.expiresAt <= Date.now()) {
        window.sessionStorage.removeItem(STORAGE_KEY);
        cachedRaw = null;
        cachedValue = null;
        return null;
      }
      return cachedValue;
    }
    const value = JSON.parse(raw);
    if (
      !value ||
      (value.title !== "WEEK" && value.title !== "MONTH") ||
      value.days !== (value.title === "WEEK" ? 7 : 30) ||
      typeof value.price !== "string" ||
      typeof value.method !== "string" ||
      !Number.isFinite(value.expiresAt)
    ) {
      cachedRaw = raw;
      cachedValue = null;
      return null;
    }
    if (value.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      cachedRaw = null;
      cachedValue = null;
      return null;
    }
    cachedRaw = raw;
    cachedValue = value as Membership;
    return cachedValue;
  } catch {
    return null;
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === STORAGE_KEY) callback();
  };
  const onVisibility = () => callback();
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", callback);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", callback);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

const getServerSnapshot = () => null;
const subscribeNoop = () => () => {};
const getTrue = () => true;
const getFalse = () => false;

export function useDemoMembership() {
  const membership = useSyncExternalStore(
    subscribe,
    readMembership,
    getServerSnapshot,
  );
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!membership) return;
    const delay = Math.max(
      0,
      Math.min(2_147_483_647, membership.expiresAt - Date.now()),
    );
    const timer = window.setTimeout(() => {
      readMembership();
      notifyChange();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [membership]);

  function activate(purchase: Purchase): boolean {
    try {
      const current = readMembership();
      if (current?.title === purchase.title) {
        notifyChange();
        return false;
      }
      const record: Membership = {
        ...purchase,
        expiresAt: Date.now() + purchase.days * DAY_MS,
      };
      const serialized = JSON.stringify(record);
      window.sessionStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedValue = record;
      setError(false);
      notifyChange();
      return true;
    } catch {
      setError(true);
      return false;
    }
  }

  function expire() {
    try {
      const current = readMembership();
      if (current) {
        const expired = JSON.stringify({ ...current, expiresAt: Date.now() });
        window.sessionStorage.setItem(STORAGE_KEY, expired);
        cachedRaw = null;
        cachedValue = null;
      }
      notifyChange();
    } catch {
      cachedRaw = null;
      cachedValue = null;
      notifyChange();
    }
  }

  return { membership, hydrated, activate, expire, error };
}
