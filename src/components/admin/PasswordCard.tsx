"use client";

import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { useAdmin } from "./AdminProvider";
import { Button, Card, Field, Input } from "./ui";

const MIN_LENGTH = 8;

/** Lets the signed-in administrator change their own password. */
export function PasswordCard() {
  const { t, toast } = useAdmin();
  const p = t.password;
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < MIN_LENGTH) return setError(p.tooShort);
    if (next !== repeat) return setError(p.mismatch);
    setBusy(true);
    const sb = browserClient();
    const { data } = await sb.auth.getUser();
    // Ask for the current password so an unattended, signed-in screen is not enough.
    const check = data.user?.email ? await sb.auth.signInWithPassword({ email: data.user.email, password: current }) : null;
    if (!check || check.error) {
      setBusy(false);
      return setError(p.wrongCurrent);
    }
    const { error } = await sb.auth.updateUser({ password: next });
    setBusy(false);
    if (error) return setError(error.code === "same_password" ? p.same : p.failed);
    setCurrent("");
    setNext("");
    setRepeat("");
    toast("success", p.changed);
  }

  const fields = [
    { label: p.current, value: current, set: setCurrent, auto: "current-password" },
    { label: p.next, value: next, set: setNext, auto: "new-password" },
    { label: p.repeat, value: repeat, set: setRepeat, auto: "new-password" },
  ];

  return (
    <Card title={p.title} lead={p.lead} className="-mt-[5.5rem] mb-28">
      <form onSubmit={submit} className="grid max-w-md gap-4" noValidate>
        {fields.map((f) => (
          <Field key={f.label} label={f.label}>
            {(id) => <Input id={id} type="password" autoComplete={f.auto} value={f.value} onChange={(e) => f.set(e.target.value)} />}
          </Field>
        ))}
        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[0.9rem] text-red-700">{error}</p>}
        <Button type="submit" loading={busy} disabled={!current || !next || !repeat} className="w-fit">
          {p.submit}
        </Button>
      </form>
    </Card>
  );
}
