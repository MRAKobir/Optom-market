"use client";

import { useAdmin } from "./AdminProvider";

export type CatOption = { id: string; name_uz: string; name_ru: string; parent_id: string | null };

export function useLocName() {
  const { locale } = useAdmin();
  return (r: { name_uz: string; name_ru: string }) => (locale === "ru" ? r.name_ru || r.name_uz : r.name_uz || r.name_ru);
}

/** <option>s for every department, each followed by its subcategories. */
export function CategoryOptions({ categories, exclude }: { categories: CatOption[]; exclude?: string }) {
  const name = useLocName();
  const depts = categories.filter((c) => !c.parent_id && c.id !== exclude);
  return (
    <>
      {depts.map((d) => {
        const subs = categories.filter((c) => c.parent_id === d.id && c.id !== exclude);
        return subs.length ? (
          <optgroup key={d.id} label={name(d)}>
            <option value={d.id}>{name(d)}</option>
            {subs.map((s) => (
              <option key={s.id} value={s.id}>
                {name(d)} › {name(s)}
              </option>
            ))}
          </optgroup>
        ) : (
          <option key={d.id} value={d.id}>
            {name(d)}
          </option>
        );
      })}
    </>
  );
}
