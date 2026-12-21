"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { dictionaries, locales, type Dictionary, type Locale } from "@/lib/i18n";
import type { Category, Settings } from "@/lib/types";

const STORAGE_KEY = "market-locale";
const listeners = new Set<() => void>();
let memoryLocale: Locale = "uz";

function readLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    return stored && locales.includes(stored) ? stored : memoryLocale;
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
  settings: Settings;
  categories: Category[];
};

const Ctx = createContext<ShopContext | null>(null);

export function ShopProvider({
  children,
  settings,
  categories,
}: {
  children: ReactNode;
  settings: Settings;
  categories: Category[];
}) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => "uz" as Locale);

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

  const value = useMemo(
    () => ({ locale, t: dictionaries[locale], setLocale, settings, categories }),
    [locale, setLocale, settings, categories],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>");
  return ctx;
}

/** Contact channels the owner has actually filled in. */
export function useContacts() {
  const { settings: s, t, locale } = useShop();
  const address = locale === "ru" ? s.address_ru || s.address_uz : s.address_uz || s.address_ru;
  const hours = locale === "ru" ? s.hours_ru || s.hours_uz : s.hours_uz || s.hours_ru;
  const telegramHandle = s.telegram_url.replace(/^https:\/\/(t|telegram)\.me\//, "@").replace(/\/$/, "");
  const rows = [
    s.telegram_url && { key: "telegram", label: t.contact.telegram, value: telegramHandle, action: t.contact.telegramAction, href: s.telegram_url },
    s.phone && { key: "phone", label: t.contact.phone, value: formatPhone(s.phone), action: t.contact.phoneAction, href: `tel:${s.phone.replace(/[^+\d]/g, "")}` },
    s.instagram_url && {
      key: "instagram",
      label: t.contact.instagram,
      value: "@" + s.instagram_url.replace(/^https:\/\/(www\.)?instagram\.com\//, "").replace(/\/.*$/, ""),
      action: t.contact.instagramAction,
      href: s.instagram_url,
    },
    (address || s.maps_url) && {
      key: "location",
      label: t.contact.location,
      value: address || t.contact.locationAction,
      action: t.contact.locationAction,
      href: s.maps_url || null,
    },
  ].filter(Boolean) as { key: string; label: string; value: string; action: string; href: string | null }[];
  return { rows, address, hours, primary: rows.find((r) => r.href) ?? null };
}

/** "+998938830112" -> "+998 93 883 01 12"; anything else is shown as typed. */
function formatPhone(raw: string) {
  const d = raw.replace(/\D/g, "");
  const m = /^998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(d);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : raw;
}
