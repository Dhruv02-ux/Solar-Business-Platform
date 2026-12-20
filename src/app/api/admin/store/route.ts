import { NextResponse } from "next/server";
import { z } from "zod";
import {
  canManageCms,
  canManageOperations,
  canManageStaff,
  createLocalStaff,
  getSession,
  listLocalStaff,
} from "@/lib/auth/session";
import { isSupabaseConfigured, newId, readStore, updateStore } from "@/lib/data/store";
import { getCloudinaryStatus } from "@/lib/integrations/cloudinary";
import { getSupabaseStatus } from "@/lib/integrations/supabase";
import {
  articleSchema,
  knowledgeNoteSchema,
  leadUpdateSchema,
  productSchema,
  projectSchema,
  quotationSchema,
  serviceSchema,
  siteSettingsSchema,
  teamMemberSchema,
} from "@/lib/security/validate";
import { slugify } from "@/lib/utils";

const staffSchema = z.object({
  email: z.string().trim().email(),
  fullName: z.string().trim().min(2).max(120),
  designation: z.string().trim().min(2).max(120),
  role: z.enum(["admin", "manager", "employee"]),
  password: z.string().min(10),
});

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const db = await readStore();
  const isManagerPlus = canManageOperations(session.role);
  const staff = canManageCms(session.role) ? await listLocalStaff() : [];

  // Role-scoped data visibility: employees only receive leads assigned to them
  const scopedLeads = isManagerPlus
    ? db.leads
    : db.leads.filter((l) => l.assignedTo === session.userId || l.assignedTo === session.fullName);

  return NextResponse.json({
    ok: true,
    user: session,
    storageMode: isSupabaseConfigured() ? "supabase" : "local-preview",
    integrations: {
      cloudinary: getCloudinaryStatus(),
      supabase: getSupabaseStatus(),
    },
    staff,
    data: {
      settings: db.settings,
      serviceAreas: db.serviceAreas,
      productCategories: db.productCategories,
      products: canManageCms(session.role) ? db.products : [],
      services: canManageCms(session.role) ? db.services : [],
      teamMembers: canManageCms(session.role) ? db.teamMembers : [],
      projects: db.projects,
      testimonials: canManageCms(session.role) ? db.testimonials : [],
      faqs: canManageCms(session.role) ? db.faqs : [],
      articles: canManageCms(session.role) ? db.articles : [],
      videos: canManageCms(session.role) ? db.videos : [],
      leads: scopedLeads,
      quotations: isManagerPlus ? db.quotations : [],
      knowledgeNotes: isManagerPlus ? db.knowledgeNotes : [],
    },
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: { entity?: string; action?: string; id?: string; payload?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const { entity, action = "upsert", id, payload } = body;
  const now = new Date().toISOString();

  // --- SITE SETTINGS (Owner/Admin) ---
  if (entity === "settings") {
    if (!canManageCms(session.role)) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }
    const parsed = siteSettingsSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid settings." }, { status: 400 });
    }
    const updated = await updateStore((db) => {
      db.settings = {
        ...db.settings,
        ...parsed.data,
        logoUrl: parsed.data.logoUrl ?? null,
        updatedAt: now,
      };
      return db.settings;
    });
    return NextResponse.json({ ok: true, item: updated });
  }

  // --- STAFF ACCOUNTS (Owner only) ---
  if (entity === "staff") {
    if (!canManageStaff(session.role)) {
      return NextResponse.json({ ok: false, error: "Only the Owner can provision staff accounts." }, { status: 403 });
    }
    const parsed = staffSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid staff data." }, { status: 400 });
    }
    const res = await createLocalStaff(parsed.data);
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: res.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true, item: res.user });
  }

  // --- LEADS CRM (Role-scoped) ---
  if (entity === "leads") {
    if (action === "delete") {
      if (!canManageCms(session.role)) {
        return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
      }
      if (!id) return NextResponse.json({ ok: false, error: "Missing lead id." }, { status: 400 });
      await updateStore((db) => {
        db.leads = db.leads.filter((l) => l.id !== id);
      });
      return NextResponse.json({ ok: true });
    }

    if (!id) return NextResponse.json({ ok: false, error: "Missing lead id." }, { status: 400 });
    const parsed = leadUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid lead update." }, { status: 400 });
    }

    const updated = await updateStore((db) => {
      const target = db.leads.find((l) => l.id === id);
      if (!target) return null;
      if (
        !canManageOperations(session.role) &&
        target.assignedTo !== session.userId &&
        target.assignedTo !== session.fullName
      ) {
        return "FORBIDDEN" as const;
      }
      if (parsed.data.status && parsed.data.status !== target.status) {
        target.activities.unshift({
          id: newId("act"),
          authorName: session.fullName,
          activityType: "status_change",
          note: `Status changed from ${target.status} to ${parsed.data.status}`,
          createdAt: now,
        });
        target.status = parsed.data.status;
      }
      if (parsed.data.assignedTo !== undefined && canManageOperations(session.role)) {
        target.assignedTo = parsed.data.assignedTo;
      }
      if (parsed.data.followUpDate !== undefined) {
        target.followUpDate = parsed.data.followUpDate;
      }
      if (parsed.data.internalNotes !== undefined) {
        target.internalNotes = parsed.data.internalNotes;
      }
      if (parsed.data.newActivityNote) {
        target.activities.unshift({
          id: newId("act"),
          authorName: session.fullName,
          activityType: parsed.data.newActivityType || "note",
          note: parsed.data.newActivityNote,
          createdAt: now,
        });
      }
      target.updatedAt = now;
      return target;
    });

    if (updated === "FORBIDDEN") return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    if (!updated) return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
    return NextResponse.json({ ok: true, item: updated });
  }

  // --- QUOTATIONS (Manager+) ---
  if (entity === "quotations") {
    if (!canManageOperations(session.role)) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }
    if (action === "delete" && id) {
      await updateStore((db) => {
        db.quotations = db.quotations.filter((q) => q.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const parsed = quotationSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid quotation." }, { status: 400 });
    }
    const items = parsed.data.items.map((it) => ({
      id: it.id || newId("qi"),
      itemName: it.itemName,
      itemType: it.itemType,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      lineTotal: Math.round(it.quantity * it.unitPrice * 100) / 100,
    }));
    const subtotal = Math.round(items.reduce((acc, it) => acc + it.lineTotal, 0) * 100) / 100;
    const taxAmount = Math.round(subtotal * (parsed.data.taxRate / 100) * 100) / 100;
    const total = Math.round((subtotal + taxAmount) * 100) / 100;

    const saved = await updateStore((db) => {
      if (parsed.data.id) {
        const idx = db.quotations.findIndex((q) => q.id === parsed.data.id);
        if (idx >= 0) {
          db.quotations[idx] = {
            ...db.quotations[idx],
            customerName: parsed.data.customerName,
            customerPhone: parsed.data.customerPhone,
            customerLocation: parsed.data.customerLocation,
            taxRate: parsed.data.taxRate,
            subtotal,
            taxAmount,
            total,
            terms: parsed.data.terms,
            validUntil: parsed.data.validUntil ?? null,
            status: parsed.data.status,
            items,
            updatedAt: now,
          };
          return db.quotations[idx];
        }
      }
      const seq = String(db.quotations.length + 1).padStart(4, "0");
      const created = {
        id: newId("qt"),
        quoteNumber: `QT-${new Date().getFullYear()}-${seq}`,
        leadId: parsed.data.leadId ?? null,
        customerName: parsed.data.customerName,
        customerPhone: parsed.data.customerPhone,
        customerLocation: parsed.data.customerLocation,
        taxRate: parsed.data.taxRate,
        subtotal,
        taxAmount,
        total,
        terms: parsed.data.terms,
        validUntil: parsed.data.validUntil ?? null,
        status: parsed.data.status,
        items,
        createdAt: now,
        updatedAt: now,
      };
      db.quotations.unshift(created);
      return created;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  // --- PRIVATE KNOWLEDGE WORKSPACE (Manager+) ---
  if (entity === "knowledgeNotes") {
    if (!canManageOperations(session.role)) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }
    if (action === "delete" && id) {
      await updateStore((db) => {
        db.knowledgeNotes = db.knowledgeNotes.filter((n) => n.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const parsed = knowledgeNoteSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid note." }, { status: 400 });
    }
    const saved = await updateStore((db) => {
      if (parsed.data.id) {
        const idx = db.knowledgeNotes.findIndex((n) => n.id === parsed.data.id);
        if (idx >= 0) {
          db.knowledgeNotes[idx] = { ...parsed.data, id: parsed.data.id, updatedAt: now };
          return db.knowledgeNotes[idx];
        }
      }
      const created = { ...parsed.data, id: newId("kn"), updatedAt: now };
      db.knowledgeNotes.unshift(created);
      return created;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  // --- CMS COLLECTIONS (Owner/Admin; projects also allow Manager) ---
  if (entity === "projects") {
    if (!canManageOperations(session.role)) {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }
    if (action === "delete" && id) {
      if (!canManageCms(session.role)) {
        return NextResponse.json({ ok: false, error: "Only admin/owner can delete projects." }, { status: 403 });
      }
      await updateStore((db) => {
        db.projects = db.projects.filter((p) => p.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const raw = (payload || {}) as Record<string, unknown>;
    const normalized = {
      ...raw,
      slug: raw.slug || slugify(String(raw.title || "project")),
    };
    const parsed = projectSchema.safeParse(normalized);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid project." }, { status: 400 });
    }
    const saved = await updateStore((db) => {
      const rec = {
        ...parsed.data,
        id: parsed.data.id || newId("proj"),
        titleHi: parsed.data.titleHi || parsed.data.title,
        descriptionHi: parsed.data.descriptionHi || parsed.data.description,
        capacityKw: parsed.data.capacityKw ?? null,
        installationDate: parsed.data.installationDate ?? null,
        completionDate: parsed.data.completionDate ?? null,
        verifiedGenerationNote: parsed.data.verifiedGenerationNote ?? null,
        images: parsed.data.images.length > 0 ? parsed.data.images : ["/images/project-placeholder.svg"],
        updatedAt: now,
      };
      const idx = db.projects.findIndex((p) => p.id === rec.id);
      if (idx >= 0) db.projects[idx] = rec;
      else db.projects.unshift(rec);
      return rec;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  if (!canManageCms(session.role)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  if (entity === "products") {
    if (action === "delete" && id) {
      await updateStore((db) => {
        db.products = db.products.filter((p) => p.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const raw = (payload || {}) as Record<string, unknown>;
    const parsed = productSchema.safeParse({
      ...raw,
      slug: raw.slug || slugify(String(raw.name || "product")),
    });
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid product." }, { status: 400 });
    }
    const saved = await updateStore((db) => {
      const rec = {
        ...parsed.data,
        id: parsed.data.id || newId("prod"),
        datasheetUrl: parsed.data.datasheetUrl ?? null,
        updatedAt: now,
      };
      const idx = db.products.findIndex((p) => p.id === rec.id);
      if (idx >= 0) db.products[idx] = rec;
      else db.products.push(rec);
      return rec;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  if (entity === "services") {
    if (action === "delete" && id) {
      await updateStore((db) => {
        db.services = db.services.filter((s) => s.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const raw = (payload || {}) as Record<string, unknown>;
    const parsed = serviceSchema.safeParse({
      ...raw,
      slug: raw.slug || slugify(String(raw.name || "service")),
    });
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid service." }, { status: 400 });
    }
    const saved = await updateStore((db) => {
      const rec = {
        ...parsed.data,
        id: parsed.data.id || newId("srv"),
        overviewHi: parsed.data.overviewHi || parsed.data.overview,
        faqs: [] as Array<{ q: string; a: string }>,
        updatedAt: now,
      };
      const idx = db.services.findIndex((s) => s.id === rec.id);
      if (idx >= 0) {
        rec.faqs = db.services[idx].faqs;
        db.services[idx] = rec;
      } else {
        db.services.push(rec);
      }
      return rec;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  if (entity === "teamMembers") {
    if (action === "delete" && id) {
      await updateStore((db) => {
        db.teamMembers = db.teamMembers.filter((t) => t.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const parsed = teamMemberSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid team member." }, { status: 400 });
    }
    const saved = await updateStore((db) => {
      const rec = {
        ...parsed.data,
        id: parsed.data.id || newId("team"),
        designationHi: parsed.data.designationHi || parsed.data.designation,
        bioHi: parsed.data.bioHi || parsed.data.bio,
      };
      const idx = db.teamMembers.findIndex((t) => t.id === rec.id);
      if (idx >= 0) db.teamMembers[idx] = rec;
      else db.teamMembers.push(rec);
      return rec;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  if (entity === "articles") {
    if (action === "delete" && id) {
      await updateStore((db) => {
        db.articles = db.articles.filter((a) => a.id !== id);
      });
      return NextResponse.json({ ok: true });
    }
    const raw = (payload || {}) as Record<string, unknown>;
    const parsed = articleSchema.safeParse({
      ...raw,
      slug: raw.slug || slugify(String(raw.title || "article")),
    });
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid article." }, { status: 400 });
    }
    const saved = await updateStore((db) => {
      const rec = {
        ...parsed.data,
        id: parsed.data.id || newId("art"),
        titleHi: parsed.data.titleHi || parsed.data.title,
        summaryHi: parsed.data.summaryHi || parsed.data.summary,
        bodyHi: parsed.data.bodyHi || parsed.data.body,
        publishedDate: parsed.data.publishedDate || now.slice(0, 10),
        lastVerifiedDate: parsed.data.lastVerifiedDate || now.slice(0, 10),
        updatedAt: now,
      };
      const idx = db.articles.findIndex((a) => a.id === rec.id);
      if (idx >= 0) db.articles[idx] = rec;
      else db.articles.unshift(rec);
      return rec;
    });
    return NextResponse.json({ ok: true, item: saved });
  }

  return NextResponse.json({ ok: false, error: "Unsupported entity." }, { status: 400 });
}
