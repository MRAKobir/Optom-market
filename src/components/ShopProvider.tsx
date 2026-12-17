"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { dictionaries, locales, type CategoryKey, type Dictionary, type Locale } from "@/lib/i18n";

const STORAGE_KEY = "market-locale";
const listeners = new Set<() => void>();
let memoryLocale: Locale = "uz";

function readLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    return stored && locales.includes(stored) ? stored : "uz";
  } catch {
    return memoryLocale;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

type ShopContext = {
  locale: Locale;
  t: Dictionary;
  setLocale: (l: Locale) => void;
  category: CategoryKey | "all";
  setCategory: (c: CategoryKey | "all") => void;
  showCategory: (c: CategoryKey) => void;
};

const Ctx = createContext<ShopContext | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => "uz" as Locale);
  const [category, setCategory] = useState<CategoryKey | "all">("all");

  const setLocale = useCallback((l: Locale) => {
    memoryLocale = l;
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // Storage can be unavailable (private mode, sandboxed frames).
    }
    listeners.forEach((cb) => cb());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const showCategory = useCallback((c: CategoryKey) => {
    setCategory(c);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const value = useMemo(
    () => ({ locale, t: dictionaries[locale], setLocale, category, setCategory, showCategory }),
    [locale, setLocale, category, showCategory],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>");
  return ctx;
}
