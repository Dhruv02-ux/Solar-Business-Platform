"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ShieldCheck, Sun, ArrowLeft } from "lucide-react";
import { Button, Field, inputBaseClasses } from "@/components/ui/primitives";

export default function AdminLoginPage() {
  const router = useRouter();
  const [loadingState, setLoadingState] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; needsSetup?: boolean }) => {
        if (d.authenticated) {
          router.replace("/admin");
          return;
        }
        setNeedsSetup(Boolean(d.needsSetup));
      })
      .catch(() => {})
      .finally(() => setLoadingState(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload = needsSetup
        ? { action: "setup", fullName, email, password }
        : { action: "login", email, password };
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Authentication failed.");
      } else {
        router.replace("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg solar-grid-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Public Website
        </Link>

        <div className="card-elevated p-7 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-fg">
              {needsSetup ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
            </span>
            <div>
              <h1 className="text-xl font-bold text-fg">
                {needsSetup ? "Initial Owner Setup" : "Admin Sign In"}
              </h1>
              <p className="text-xs text-fg-muted">
                Protected Business Management Portal
              </p>
            </div>
          </div>

          {needsSetup && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              No owner account exists yet. Create your private local owner login (min 10 characters with uppercase, lowercase, and number). For production, connect Supabase Auth and set <code>ALLOW_LOCAL_ADMIN_SETUP=false</code>.
            </div>
          )}

          {loadingState ? (
            <div className="py-6 text-center text-sm text-fg-muted flex items-center justify-center gap-2">
              <Sun className="h-4 w-4 animate-spin text-primary" />
              Checking portal status…
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <Field label="Owner Full Name" required>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputBaseClasses}
                    placeholder="Enter owner name"
                  />
                </Field>
              )}
              <Field label="Email Address" required>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className={inputBaseClasses}
                />
              </Field>
              <Field
                label="Password"
                required
                hint={
                  needsSetup
                    ? "Min 10 characters, uppercase, lowercase & number."
                    : undefined
                }
              >
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={needsSetup ? "new-password" : "current-password"}
                  className={inputBaseClasses}
                />
              </Field>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300"
                >
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting
                  ? "Please wait…"
                  : needsSetup
                  ? "Create Owner Account & Enter"
                  : "Sign In Securely"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
