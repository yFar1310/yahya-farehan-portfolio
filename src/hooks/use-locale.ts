"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Locale } from "@/types/portfolio";

const STORAGE_KEY = "portfolio-locale";
const CHANGE_EVENT = "portfolio-language-change";

function readLocale(): Locale {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "fr";
  } catch {
    return "fr";
  }
}

function subscribe(callback: () => void) {
  const onStorage = () => { memoryLocale = undefined; callback(); };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

let memoryLocale: Locale | undefined;
const getLocale = () => memoryLocale ?? readLocale();
const getServerLocale = (): Locale => "fr";

export function useLocale() {
  const locale = useSyncExternalStore(subscribe, getLocale, getServerLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(next: Locale) {
    memoryLocale = next;
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch { /* Session preference still works. */ }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return { locale, setLocale };
}
