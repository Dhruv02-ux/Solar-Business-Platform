"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { usePrefs } from "@/lib/i18n/context";
import { Button, Field, inputBaseClasses } from "@/components/ui/primitives";

export function EnquiryForm({
  defaultLocation = "",
  defaultBill = "",
  defaultCategory = "residential",
  defaultService = "Residential Solar Installation",
  source = "website_form",
}: {
  defaultLocation?: string;
  defaultBill?: string;
  defaultCategory?: "residential" | "commercial" | "industrial" | "agricultural";
  defaultService?: string;
  source?: string;
}) {
  const { t } = usePrefs();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState(defaultLocation);
  const [customerType, setCustomerType] = useState(defaultCategory);
  const [serviceRequired, setServiceRequired] = useState(defaultService);
  const [monthlyBill, setMonthlyBill] = useState(defaultBill);
  const [message, setMessage] = useState("");
  const [consentGiven, setConsentGiven] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !phone.trim() || !location.trim() || !consentGiven) {
      setError(t.form.required);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          location,
          customerType,
          serviceRequired,
          monthlyBill: monthlyBill ? Number(monthlyBill) : null,
          message,
          consentGiven,
          source,
          website,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || t.form.errorFallback);
      } else {
        setSubmitted(true);
        setName("");
        setPhone("");
        setEmail("");
        setMessage("");
        setConsentGiven(false);
      }
    } catch {
      setError(t.form.errorFallback);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="card-surface p-8 text-center space-y-4">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
          <CheckCircle2 className="h-6 w-6" />
        </span>
        <h3 className="text-xl font-bold text-fg">{t.form.successTitle}</h3>
        <p className="text-sm text-fg-muted max-w-md mx-auto leading-relaxed">
          {t.form.successBody}
        </p>
        <Button variant="outline" onClick={() => setSubmitted(false)}>
          Submit another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-surface p-6 sm:p-8 space-y-4" noValidate>
      <div>
        <h3 className="text-xl font-bold text-fg">{t.form.title}</h3>
        <p className="text-sm text-fg-muted mt-1">{t.form.subtitle}</p>
      </div>

      {/* Anti-spam honeypot hidden from humans */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.form.name} required>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputBaseClasses}
          />
        </Field>
        <Field label={t.form.phone} required>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91"
            className={inputBaseClasses}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.form.location} required>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Safidon / Jind / Panipat"
            className={inputBaseClasses}
          />
        </Field>
        <Field label={t.form.email}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputBaseClasses}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.form.customerType} required>
          <select
            value={customerType}
            onChange={(e) =>
              setCustomerType(e.target.value as typeof customerType)
            }
            className={inputBaseClasses}
          >
            <option value="residential">{t.common.residential}</option>
            <option value="commercial">{t.common.commercial}</option>
            <option value="industrial">{t.common.industrial}</option>
            <option value="agricultural">{t.common.agricultural}</option>
          </select>
        </Field>
        <Field label={t.form.monthlyBill}>
          <input
            type="number"
            min={0}
            value={monthlyBill}
            onChange={(e) => setMonthlyBill(e.target.value)}
            placeholder="e.g. 4500"
            className={inputBaseClasses}
          />
        </Field>
      </div>

      <Field label={t.form.serviceRequired} required>
        <input
          type="text"
          required
          value={serviceRequired}
          onChange={(e) => setServiceRequired(e.target.value)}
          className={inputBaseClasses}
        />
      </Field>

      <Field label={t.form.message}>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={inputBaseClasses}
        />
      </Field>

      <label className="flex items-start gap-2.5 text-sm text-fg-muted cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[var(--primary)]"
        />
        <span>{t.form.consent}</span>
      </label>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
        <Send className="h-4 w-4" />
        <span>{submitting ? t.form.submitting : t.form.submit}</span>
      </Button>
    </form>
  );
}
