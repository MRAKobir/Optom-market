"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StarMark } from "@/components/Logo";
import { browserClient } from "@/lib/supabase/browser";
import { useAdmin } from "./AdminProvider";
import { Button, Field, Input } from "./ui";

export function LoginForm({ configured }: { configured: boolean }) {
  const { t } = useAdmin();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(configured ? null : t.login.notConfigured);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const sb = browserClient();
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      setBusy(false);
      setError(t.login.invalid);
      return;
    }
    // Only listed administrators may continue; anyone else is signed out again.
    const { data: admin } = await sb.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (!admin) {
      await sb.auth.signOut();
      setBusy(false);
      setError(t.login.notAdmin);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-paper px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <StarMark className="h-12 w-12 text-cobalt" />
          <h1 className="mt-5 font-display text-[1.6rem] font-light tracking-[-0.04em]">{t.login.title}</h1>
          <p className="mt-1.5 text-muted">{t.login.lead}</p>
        </div>
        <form onSubmit={submit} className="space-y-5 rounded-3xl border border-line/70 bg-white p-6 sm:p-8" noValidate>
          <Field label={t.login.email}>
            {(id) => <Input id={id} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={!configured} />}
          </Field>
          <Field label={t.login.password}>
            {(id) => (
              <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={!configured} />
            )}
          </Field>
          {error && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[0.9rem] text-red-700">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" loading={busy} disabled={!configured || !email || !password}>
            {busy ? t.login.submitting : t.login.submit}
          </Button>
        </form>
        <p className="mt-6 text-center">
          <Link href="/" className="text-[0.9rem] text-muted hover:text-graphite">← {t.login.back}</Link>
        </p>
      </div>
    </div>
  );
}
