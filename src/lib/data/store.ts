import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { INITIAL_SEED_DATA } from "./seed-data";
import type {
  Article,
  Lead,
  KnowledgeNote,
  Product,
  Project,
  Quotation,
  Service,
  SiteSettings,
  StoreDatabase,
  TeamMember,
  VideoItem,
} from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "local-store.json");

import { isSupabaseReady } from "@/lib/integrations/supabase";

export function isSupabaseConfigured(): boolean {
  return isSupabaseReady();
}

/**
 * Simple in-process write mutex to avoid overlapping local JSON writes.
 * Production deployments use Supabase/PostgreSQL via migrations in /supabase/migrations.
 */
let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureStoreFile(): Promise<StoreDatabase> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StoreDatabase;
    return parsed;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(INITIAL_SEED_DATA, null, 2), "utf-8");
    return structuredClone(INITIAL_SEED_DATA);
  }
}

export async function readStore(): Promise<StoreDatabase> {
  return ensureStoreFile();
}

export async function updateStore<T>(
  mutator: (db: StoreDatabase) => T | Promise<T>
): Promise<T> {
  const run = async () => {
    const db = await ensureStoreFile();
    const result = await mutator(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf-8");
    await fs.rename(tmpPath, STORE_PATH);
    return result;
  };
  const next = writeQueue.then(run, run);
  writeQueue = next.catch(() => {});
  return next;
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

// --- Convenience Public Read Helpers ---
export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await readStore();
  return db.settings;
}

export async function getPublicCatalog() {
  const db = await readStore();
  return {
    settings: db.settings,
    serviceAreas: db.serviceAreas.filter((a) => a.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    categories: db.productCategories.filter((c) => c.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    products: db.products.filter((p) => p.status === "published").sort((a, b) => a.sortOrder - b.sortOrder),
    services: db.services.filter((s) => s.isEnabled).sort((a, b) => a.sortOrder - b.sortOrder),
    team: db.teamMembers.filter((t) => t.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    projects: db.projects.filter((p) => p.status === "published"),
    testimonials: db.testimonials.filter((t) => t.status === "published" && t.hasCustomerConsent),
    faqs: db.faqs.filter((f) => f.status === "published").sort((a, b) => a.sortOrder - b.sortOrder),
    articles: db.articles.filter((a) => a.status === "published"),
    videos: db.videos.filter((v) => v.status === "published"),
  };
}

export async function getAdminOverview() {
  const db = await readStore();
  const today = new Date().toISOString().slice(0, 10);
  return {
    totalLeads: db.leads.length,
    newLeads: db.leads.filter((l) => l.status === "new").length,
    followUpsDue: db.leads.filter(
      (l) =>
        l.followUpDate &&
        l.followUpDate <= today &&
        !["converted", "lost"].includes(l.status)
    ).length,
    convertedLeads: db.leads.filter((l) => l.status === "converted").length,
    lostLeads: db.leads.filter((l) => l.status === "lost").length,
    publishedProducts: db.products.filter((p) => p.status === "published").length,
    enabledServices: db.services.filter((s) => s.isEnabled).length,
    publishedProjects: db.projects.filter((p) => p.status === "published").length,
    publishedArticles: db.articles.filter((a) => a.status === "published").length,
    quotationsCount: db.quotations.length,
    knowledgeCount: db.knowledgeNotes.length,
    recentLeads: [...db.leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    recentProjects: [...db.projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4),
    storageMode: isSupabaseConfigured() ? "supabase" : "local-preview",
  };
}

// Re-export entity types for route convenience
export type {
  Article,
  Lead,
  KnowledgeNote,
  Product,
  Project,
  Quotation,
  Service,
  TeamMember,
  VideoItem,
};
