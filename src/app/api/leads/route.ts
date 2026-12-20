import { NextResponse } from "next/server";
import { newId, readStore, updateStore } from "@/lib/data/store";
import { mirrorLeadToSupabase } from "@/lib/integrations/supabase";
import { leadSubmitSchema } from "@/lib/security/validate";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`lead:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many requests. Please try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = leadSubmitSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Please check required fields.";
    return NextResponse.json({ ok: false, error: firstIssue }, { status: 400 });
  }

  const data = parsed.data;
  // Silently succeed on honeypot hits to avoid tipping off bots
  if (data.website && data.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  // Basic duplicate submission check (same phone + service within 10 minutes)
  const db = await readStore();
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  const normalizedPhone = data.phone.replace(/[^\d]/g, "");
  const isDuplicate = db.leads.some((lead) => {
    const samePhone = lead.phone.replace(/[^\d]/g, "") === normalizedPhone;
    const sameService = lead.serviceRequired.toLowerCase() === data.serviceRequired.toLowerCase();
    const recent = new Date(lead.createdAt).getTime() >= tenMinutesAgo;
    return samePhone && sameService && recent;
  });

  if (isDuplicate) {
    return NextResponse.json(
      { ok: false, error: "A similar enquiry was already received recently. Our team will reach out shortly." },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const lead = await updateStore((store) => {
    const created = {
      id: newId("lead"),
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      location: data.location,
      customerType: data.customerType,
      serviceRequired: data.serviceRequired,
      monthlyBill: data.monthlyBill ?? null,
      message: data.message,
      consentGiven: true,
      source: data.source,
      status: "new" as const,
      assignedTo: null,
      followUpDate: null,
      internalNotes: "",
      activities: [
        {
          id: newId("act"),
          authorName: "System",
          activityType: "note" as const,
          note: `Enquiry submitted via ${data.source}`,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    store.leads.unshift(created);
    return created;
  });

  // Mirror to Supabase public.leads when real Supabase Project URL + keys are active
  const mirror = await mirrorLeadToSupabase({
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    location: lead.location,
    customerType: lead.customerType,
    serviceRequired: lead.serviceRequired,
    monthlyBill: lead.monthlyBill,
    message: lead.message,
    consentGiven: true,
    source: lead.source,
  });

  return NextResponse.json(
    { ok: true, id: lead.id, syncedToSupabase: mirror.mirrored },
    { status: 201 }
  );
}
