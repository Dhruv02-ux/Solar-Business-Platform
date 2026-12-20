import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase integration helper.
 * Supports both modern SUPABASE_SECRET_KEY (sb_secret_...) and legacy SUPABASE_SERVICE_ROLE_KEY.
 * Safely treats placeholder URLs (e.g. your-project-id.supabase.co) as unconfigured so the
 * app never crashes during local development.
 */

export function getSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  if (!url || url.includes("your-project-id")) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? url.replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

export function getSupabasePublishableKey(): string | null {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;
}

export function getSupabaseSecretKey(): string | null {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    null
  );
}

export function isSupabaseReady(): boolean {
  return Boolean(
    getSupabaseUrl() &&
      (getSupabasePublishableKey() || getSupabaseSecretKey())
  );
}

export function getSupabaseStatus() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const isPlaceholderUrl = rawUrl.includes("your-project-id");
  return {
    ready: isSupabaseReady(),
    hasUrl: Boolean(getSupabaseUrl()),
    isPlaceholderUrl,
    hasPublishableKey: Boolean(getSupabasePublishableKey()),
    hasSecretKey: Boolean(getSupabaseSecretKey()),
  };
}

let cachedAdmin: SupabaseClient | null = null;

/** Server-side privileged client (never import into browser/client components) */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabaseSecretKey();
  if (!url || !key) return null;
  if (!cachedAdmin) {
    cachedAdmin = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return cachedAdmin;
}

export function getSupabasePublic(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabasePublishableKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/** Best-effort mirror of a validated public lead into Supabase public.leads when ready */
export async function mirrorLeadToSupabase(lead: {
  name: string;
  phone: string;
  email?: string;
  location: string;
  customerType: string;
  serviceRequired: string;
  monthlyBill: number | null;
  message: string;
  consentGiven: boolean;
  source: string;
}): Promise<{ mirrored: boolean; reason?: string }> {
  const client = getSupabaseAdmin();
  if (!client) return { mirrored: false, reason: "supabase_not_ready" };

  try {
    const { error } = await client.from("leads").insert({
      name: lead.name,
      phone: lead.phone,
      email: lead.email || null,
      location: lead.location,
      customer_type: lead.customerType,
      service_required: lead.serviceRequired,
      monthly_bill: lead.monthlyBill,
      message: lead.message,
      consent_given: lead.consentGiven,
      source: lead.source,
      status: "new",
    });
    if (error) {
      return { mirrored: false, reason: error.message };
    }
    return { mirrored: true };
  } catch (err) {
    return {
      mirrored: false,
      reason: err instanceof Error ? err.message : "unknown_error",
    };
  }
}
