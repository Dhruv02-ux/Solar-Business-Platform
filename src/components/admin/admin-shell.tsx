"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  Briefcase,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Printer,
  Search,
  Settings,
  Shield,
  Sun,
  Trash2,
  Upload,
  Users,
  Wrench,
} from "lucide-react";
import type {
  AdminUser,
  Article,
  KnowledgeNote,
  Lead,
  LeadStatus,
  Product,
  ProductCategory,
  Project,
  Quotation,
  Service,
  SiteSettings,
  TeamMember,
  UserRole,
} from "@/lib/types";
import {
  formatINR,
  LEAD_STATUS_OPTIONS,
  QUOTATION_STATUS_OPTIONS,
} from "@/lib/config/site";
import {
  Badge,
  Button,
  buttonClasses,
  Field,
  inputBaseClasses,
} from "@/components/ui/primitives";
import { cn, safeExternalUrl } from "@/lib/utils";

type TabId =
  | "overview"
  | "leads"
  | "quotations"
  | "products"
  | "services"
  | "projects"
  | "articles"
  | "team"
  | "knowledge"
  | "settings"
  | "staff";

interface AdminApiPayload {
  ok: boolean;
  user: {
    userId: string;
    email: string;
    fullName: string;
    role: UserRole;
  };
  storageMode: "supabase" | "local-preview";
  integrations?: {
    cloudinary: { configured: boolean; cloudNameSet: boolean; hasInvalidCloudNameFormat: boolean };
    supabase: { ready: boolean; hasUrl: boolean; isPlaceholderUrl: boolean; hasPublishableKey: boolean; hasSecretKey: boolean };
  };
  staff: AdminUser[];
  data: {
    settings: SiteSettings;
    productCategories: ProductCategory[];
    products: Product[];
    services: Service[];
    teamMembers: TeamMember[];
    projects: Project[];
    articles: Article[];
    leads: Lead[];
    quotations: Quotation[];
    knowledgeNotes: KnowledgeNote[];
  };
}

export function AdminShell() {
  const router = useRouter();
  const [state, setState] = useState<AdminApiPayload | null>(null);
  const [tab, setTab] = useState<TabId>("overview");
  const [toast, setToast] = useState<{ msg: string; tone: "ok" | "err" } | null>(null);
  const [uploading, setUploading] = useState(false);

  // Filters
  const [leadQuery, setLeadQuery] = useState("");
  const [leadStatusFilter, setLeadStatusFilter] = useState("all");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [printQuote, setPrintQuote] = useState<Quotation | null>(null);

  const notify = (msg: string, tone: "ok" | "err" = "ok") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    const res = await fetch("/api/admin/store", { cache: "no-store" });
    if (res.status === 401) {
      router.replace("/admin/login");
      return;
    }
    const json = (await res.json()) as AdminApiPayload;
    if (json.ok) setState(json);
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const mutate = async (
    entity: string,
    payload: unknown,
    options?: { action?: string; id?: string; successMsg?: string }
  ) => {
    const res = await fetch("/api/admin/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity,
        action: options?.action ?? "upsert",
        id: options?.id,
        payload,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      notify(json.error || "Operation failed.", "err");
      return false;
    }
    notify(options?.successMsg || "Saved successfully.");
    await loadData();
    return true;
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.ok || !json.url) {
        notify(json.error || "Upload failed.", "err");
        return null;
      }
      notify("Image uploaded.");
      return json.url;
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    router.replace("/admin/login");
  };

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg text-fg-muted gap-2">
        <Sun className="h-5 w-5 animate-spin text-primary" />
        Loading Admin Workspace…
      </div>
    );
  }

  const { user, data, storageMode, staff } = state;
  const isAdmin = user.role === "owner" || user.role === "admin";
  const isManagerPlus = isAdmin || user.role === "manager";
  const today = new Date().toISOString().slice(0, 10);

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode; show: boolean }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" />, show: true },
    { id: "leads", label: "Leads CRM", icon: <Briefcase className="h-4 w-4" />, show: true },
    { id: "quotations", label: "Quotations", icon: <FileText className="h-4 w-4" />, show: isManagerPlus },
    { id: "projects", label: "Projects", icon: <FolderKanban className="h-4 w-4" />, show: isManagerPlus },
    { id: "products", label: "Products CMS", icon: <Package className="h-4 w-4" />, show: isAdmin },
    { id: "services", label: "Services CMS", icon: <Wrench className="h-4 w-4" />, show: isAdmin },
    { id: "articles", label: "Tech & Policy CMS", icon: <BookOpen className="h-4 w-4" />, show: isAdmin },
    { id: "team", label: "Team CMS", icon: <Users className="h-4 w-4" />, show: isAdmin },
    { id: "knowledge", label: "Knowledge Hub", icon: <Bookmark className="h-4 w-4" />, show: isManagerPlus },
    { id: "settings", label: "Site & Owner Settings", icon: <Settings className="h-4 w-4" />, show: isAdmin },
    { id: "staff", label: "Staff Accounts", icon: <Shield className="h-4 w-4" />, show: user.role === "owner" },
  ];

  // Printable quotation modal/sheet
  if (printQuote) {
    return (
      <div className="min-h-screen bg-bg p-4 sm:p-8">
        <div className="no-print max-w-3xl mx-auto mb-4 flex items-center justify-between gap-4">
          <Button variant="outline" onClick={() => setPrintQuote(null)}>
            ← Back to Quotations
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        </div>
        <div className="print-sheet max-w-3xl mx-auto bg-white text-black border border-border rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="flex justify-between items-start border-b border-neutral-200 pb-6">
            <div>
              <h1 className="text-2xl font-extrabold">{data.settings.businessName}</h1>
              <p className="text-xs text-neutral-600 mt-1">{data.settings.address}</p>
              <p className="text-xs text-neutral-600">
                {data.settings.phone} • {data.settings.email}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase font-bold tracking-widest text-emerald-700">
                QUOTATION
              </p>
              <p className="text-lg font-bold mt-1">{printQuote.quoteNumber}</p>
              <p className="text-xs text-neutral-500">
                Date: {printQuote.createdAt.slice(0, 10)}
              </p>
              {printQuote.validUntil && (
                <p className="text-xs text-neutral-500">Valid until: {printQuote.validUntil}</p>
              )}
            </div>
          </div>

          <div className="text-sm space-y-0.5">
            <p className="text-xs font-semibold uppercase text-neutral-500">Prepared For</p>
            <p className="font-bold text-base">{printQuote.customerName}</p>
            <p>{printQuote.customerLocation}</p>
            <p>{printQuote.customerPhone}</p>
          </div>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-y border-neutral-300 text-left text-xs uppercase text-neutral-600">
                <th className="py-2.5 pr-3">Item / Description</th>
                <th className="py-2.5 px-2 text-right">Qty</th>
                <th className="py-2.5 px-2 text-right">Unit Price</th>
                <th className="py-2.5 pl-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {printQuote.items.map((it) => (
                <tr key={it.id}>
                  <td className="py-2.5 pr-3 font-medium">{it.itemName}</td>
                  <td className="py-2.5 px-2 text-right">{it.quantity}</td>
                  <td className="py-2.5 px-2 text-right">{formatINR(it.unitPrice)}</td>
                  <td className="py-2.5 pl-2 text-right font-semibold">
                    {formatINR(it.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto max-w-xs space-y-1.5 text-sm border-t border-neutral-300 pt-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span>{formatINR(printQuote.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Tax ({printQuote.taxRate}%)</span>
              <span>{formatINR(printQuote.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-neutral-300 pt-2">
              <span>Total</span>
              <span>{formatINR(printQuote.total)}</span>
            </div>
          </div>

          {printQuote.terms && (
            <div className="pt-4 border-t border-neutral-200 text-xs text-neutral-600 space-y-1">
              <p className="font-semibold text-neutral-800">Terms &amp; Conditions</p>
              <p className="whitespace-pre-line leading-relaxed">{printQuote.terms}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const filteredLeads = data.leads.filter((l) => {
    const matchesStatus = leadStatusFilter === "all" || l.status === leadStatusFilter;
    const q = leadQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.location.toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });
  const selectedLead = data.leads.find((l) => l.id === selectedLeadId) ?? null;

  return (
    <div className="min-h-screen bg-bg flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-dark-band text-white border-b lg:border-b-0 lg:border-r border-white/10 shrink-0 flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-[#071614] shrink-0">
              <Sun className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">Owner CMS</p>
              <p className="text-[11px] text-emerald-200/70 truncate capitalize">
                {user.role} • {user.fullName}
              </p>
            </div>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {navItems
            .filter((n) => n.show)
            .map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition whitespace-nowrap cursor-pointer text-left",
                  tab === item.id
                    ? "bg-lime text-[#071614]"
                    : "text-emerald-100/75 hover:bg-white/10 hover:text-white"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
        </nav>

        <div className="p-3 border-t border-white/10 flex lg:flex-col gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-emerald-200/80 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/15 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full space-y-6">
        {/* Top Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <h1 className="text-2xl font-bold text-fg capitalize">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-xs text-fg-muted mt-0.5">
              {storageMode === "supabase"
                ? "Connected to Supabase PostgreSQL"
                : "Local Preview Storage (D drive ./data/local-store.json) — connect Supabase for production"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {state.integrations?.cloudinary.configured && (
              <Badge tone="primary">Cloudinary CDN Active</Badge>
            )}
            {state.integrations?.supabase.isPlaceholderUrl ? (
              <Badge tone="warn">Supabase: Replace Placeholder Project URL</Badge>
            ) : storageMode === "supabase" ? (
              <Badge tone="primary">Supabase Ready</Badge>
            ) : (
              <Badge tone="warn">Local Preview Storage</Badge>
            )}
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className={cn(
              "fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-sm font-medium shadow-xl border",
              toast.tone === "ok"
                ? "bg-primary text-primary-fg border-primary"
                : "bg-red-600 text-white border-red-700"
            )}
          >
            {toast.msg}
          </div>
        )}

        {/* --- OVERVIEW --- */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Enquiries", val: data.leads.length },
                { label: "New Enquiries", val: data.leads.filter((l) => l.status === "new").length },
                {
                  label: "Follow-ups Due",
                  val: data.leads.filter(
                    (l) => l.followUpDate && l.followUpDate <= today && !["converted", "lost"].includes(l.status)
                  ).length,
                },
                { label: "Converted Leads", val: data.leads.filter((l) => l.status === "converted").length },
                { label: "Lost Leads", val: data.leads.filter((l) => l.status === "lost").length },
                { label: "Published Products", val: data.products.filter((p) => p.status === "published").length },
                { label: "Published Projects", val: data.projects.filter((p) => p.status === "published").length },
                { label: "Quotations", val: data.quotations.length },
              ].map((stat) => (
                <div key={stat.label} className="card-surface p-5">
                  <p className="text-xs font-medium text-fg-muted">{stat.label}</p>
                  <p className="text-3xl font-bold text-fg mt-1">{stat.val}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card-surface p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-fg">Recent Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => setTab("leads")}
                    className="text-xs font-semibold text-primary cursor-pointer"
                  >
                    Open CRM →
                  </button>
                </div>
                {data.leads.length === 0 ? (
                  <p className="text-sm text-fg-muted">
                    No customer enquiries yet. Enquiries submitted on the public website appear here securely.
                  </p>
                ) : (
                  <div className="divide-y divide-border text-sm">
                    {data.leads.slice(0, 5).map((l) => (
                      <div key={l.id} className="py-2.5 flex justify-between items-center gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-fg truncate">{l.name}</p>
                          <p className="text-xs text-fg-muted truncate">
                            {l.location} • {l.serviceRequired}
                          </p>
                        </div>
                        <Badge tone="neutral">{l.status.replaceAll("_", " ")}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card-surface p-6 space-y-3">
                <h2 className="font-bold text-fg">Next Actions Before Live Launch</h2>
                <ul className="space-y-2 text-sm text-fg-muted list-disc pl-5">
                  <li>Upload the authentic owner portrait, name &amp; phone under <strong>Site &amp; Owner Settings</strong>.</li>
                  <li>Replace placeholder team slots and project photos with approved originals.</li>
                  <li>Verify product brands, datasheets and applicable GST rate before issuing quotations.</li>
                  <li>Connect Supabase Auth &amp; run migrations in <code>supabase/migrations/</code> for production.</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* --- LEADS CRM --- */}
        {tab === "leads" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 items-center">
                <div className="relative">
                  <Search className="h-4 w-4 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={leadQuery}
                    onChange={(e) => setLeadQuery(e.target.value)}
                    placeholder="Search name, phone, city…"
                    className={cn(inputBaseClasses, "pl-9 w-60")}
                  />
                </div>
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value)}
                  className={cn(inputBaseClasses, "w-48")}
                >
                  <option value="all">All Statuses</option>
                  {LEAD_STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              {isManagerPlus && (
                <a
                  href="/api/admin/leads/export"
                  className={buttonClasses("outline", "sm")}
                >
                  <Download className="h-4 w-4" /> Export CSV
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 card-surface overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-bg-subtle border-b border-border text-left text-xs uppercase text-fg-muted">
                      <tr>
                        <th className="p-3">Customer</th>
                        <th className="p-3">Location</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Follow-up</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredLeads.map((l) => (
                        <tr
                          key={l.id}
                          onClick={() => setSelectedLeadId(l.id)}
                          className={cn(
                            "cursor-pointer hover:bg-bg-subtle transition",
                            selectedLeadId === l.id && "bg-primary-soft/60"
                          )}
                        >
                          <td className="p-3">
                            <p className="font-semibold text-fg">{l.name}</p>
                            <p className="text-xs text-fg-muted">{l.phone}</p>
                          </td>
                          <td className="p-3 text-fg-muted">{l.location}</td>
                          <td className="p-3">
                            <Badge tone="neutral">{l.status.replaceAll("_", " ")}</Badge>
                          </td>
                          <td className="p-3 text-xs text-fg-muted">{l.followUpDate || "—"}</td>
                        </tr>
                      ))}
                      {filteredLeads.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-sm text-fg-muted">
                            No matching leads found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-5">
                {selectedLead ? (
                  <div className="card-surface p-5 space-y-4">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-fg">{selectedLead.name}</h3>
                        <p className="text-xs text-fg-muted">
                          {selectedLead.phone} • {selectedLead.location}
                        </p>
                      </div>
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (window.confirm("Delete this lead permanently?")) {
                              await mutate("leads", null, { action: "delete", id: selectedLead.id });
                              setSelectedLeadId(null);
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>

                    <div className="text-xs bg-bg-subtle rounded-lg p-3 space-y-1">
                      <p><strong>Service:</strong> {selectedLead.serviceRequired}</p>
                      <p><strong>Type:</strong> {selectedLead.customerType}</p>
                      <p><strong>Monthly Bill:</strong> {selectedLead.monthlyBill ? formatINR(selectedLead.monthlyBill) : "—"}</p>
                      {selectedLead.message && <p><strong>Message:</strong> {selectedLead.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Status">
                        <select
                          value={selectedLead.status}
                          onChange={(e) =>
                            mutate(
                              "leads",
                              { status: e.target.value as LeadStatus },
                              { id: selectedLead.id }
                            )
                          }
                          className={inputBaseClasses}
                        >
                          {LEAD_STATUS_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Follow-up Date">
                        <input
                          type="date"
                          value={selectedLead.followUpDate || ""}
                          onChange={(e) =>
                            mutate(
                              "leads",
                              { followUpDate: e.target.value || null },
                              { id: selectedLead.id }
                            )
                          }
                          className={inputBaseClasses}
                        />
                      </Field>
                    </div>

                    <Field label="Add Note / Contact Activity">
                      <div className="flex gap-2">
                        <input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="e.g. Called customer, site visit Friday"
                          className={inputBaseClasses}
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={async () => {
                            if (!noteDraft.trim()) return;
                            const ok = await mutate(
                              "leads",
                              { newActivityNote: noteDraft, newActivityType: "note" },
                              { id: selectedLead.id }
                            );
                            if (ok) setNoteDraft("");
                          }}
                        >
                          Log
                        </Button>
                      </div>
                    </Field>

                    <div className="space-y-2 max-h-56 overflow-y-auto border-t border-border pt-3">
                      <p className="text-xs font-semibold text-fg">Activity Timeline</p>
                      {selectedLead.activities.map((a) => (
                        <div key={a.id} className="text-xs bg-bg-subtle rounded-lg p-2.5">
                          <p className="text-fg">{a.note}</p>
                          <p className="text-fg-muted mt-0.5">
                            {a.authorName} • {a.createdAt.slice(0, 16).replace("T", " ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="card-surface p-8 text-center text-sm text-fg-muted">
                    Select a lead from the table to inspect details, update status, schedule follow-ups and log calls.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- QUOTATIONS --- */}
        {tab === "quotations" && isManagerPlus && (
          <QuotationsTab
            quotations={data.quotations}
            defaultTaxRate={data.settings.defaultTaxRate}
            defaultTerms={data.settings.quotationTerms}
            onSave={(q) => mutate("quotations", q, { successMsg: "Quotation saved." })}
            onDelete={(id) => mutate("quotations", null, { action: "delete", id })}
            onPrint={(q) => setPrintQuote(q)}
          />
        )}

        {/* --- SETTINGS & OWNER PROFILE --- */}
        {tab === "settings" && isAdmin && (
          <SettingsTab
            settings={data.settings}
            uploading={uploading}
            onUpload={uploadImage}
            onSave={(s) => mutate("settings", s, { successMsg: "Site & owner settings updated." })}
          />
        )}

        {/* --- PRODUCTS CMS --- */}
        {tab === "products" && isAdmin && (
          <SimpleCmsTab
            title="Solar Products"
            items={data.products}
            categories={data.productCategories}
            uploading={uploading}
            onUpload={uploadImage}
            onSave={(p) => mutate("products", p)}
            onDelete={(id) => mutate("products", null, { action: "delete", id })}
            mode="products"
          />
        )}

        {/* --- SERVICES CMS --- */}
        {tab === "services" && isAdmin && (
          <div className="space-y-4">
            {data.services.map((srv) => (
              <div
                key={srv.id}
                className="card-surface p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="max-w-xl">
                  <p className="font-bold text-fg">{srv.name}</p>
                  <p className="text-xs text-fg-muted mt-1">{srv.shortDescription}</p>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={srv.isEnabled}
                    onChange={(e) =>
                      mutate("services", { ...srv, isEnabled: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>{srv.isEnabled ? "Enabled on Site" : "Hidden"}</span>
                </label>
              </div>
            ))}
          </div>
        )}

        {/* --- PROJECTS CMS --- */}
        {tab === "projects" && isManagerPlus && (
          <SimpleCmsTab
            title="Project Portfolio"
            items={data.projects}
            uploading={uploading}
            onUpload={uploadImage}
            onSave={(p) => mutate("projects", p)}
            onDelete={
              isAdmin
                ? (id) => mutate("projects", null, { action: "delete", id })
                : undefined
            }
            mode="projects"
          />
        )}

        {/* --- ARTICLES / TECH / POLICIES CMS --- */}
        {tab === "articles" && isAdmin && (
          <div className="space-y-4">
            <p className="text-xs text-fg-muted">
              Manage solar technologies, government policies and industry updates. All entries stay labelled with last verified date.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.articles.map((art) => (
                <div key={art.id} className="card-surface p-5 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-1.5 flex-wrap">
                      <Badge tone="neutral">{art.contentType}</Badge>
                      <Badge tone={art.status === "published" ? "primary" : "warn"}>
                        {art.status}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        mutate("articles", {
                          ...art,
                          status: art.status === "published" ? "draft" : "published",
                        })
                      }
                    >
                      {art.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                  </div>
                  <p className="font-bold text-sm text-fg">{art.title}</p>
                  <p className="text-xs text-fg-muted line-clamp-2">{art.summary}</p>
                  <p className="text-[11px] text-fg-muted">
                    Verified: {art.lastVerifiedDate} • {art.sourceName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TEAM CMS --- */}
        {tab === "team" && isAdmin && (
          <SimpleCmsTab
            title="Team Members"
            items={data.teamMembers}
            uploading={uploading}
            onUpload={uploadImage}
            onSave={(m) => mutate("teamMembers", m)}
            onDelete={(id) => mutate("teamMembers", null, { action: "delete", id })}
            mode="team"
          />
        )}

        {/* --- PRIVATE KNOWLEDGE HUB --- */}
        {tab === "knowledge" && isManagerPlus && (
          <KnowledgeTab
            notes={data.knowledgeNotes}
            onSave={(n) => mutate("knowledgeNotes", n)}
            onDelete={(id) => mutate("knowledgeNotes", null, { action: "delete", id })}
          />
        )}

        {/* --- STAFF ACCOUNTS (Owner Only) --- */}
        {tab === "staff" && user.role === "owner" && (
          <StaffTab
            staff={staff}
            onCreate={(s) => mutate("staff", s, { successMsg: "Staff account created." })}
          />
        )}
      </main>
    </div>
  );
}

/* ---------- SUB-COMPONENTS ---------- */

function SettingsTab({
  settings,
  uploading,
  onUpload,
  onSave,
}: {
  settings: SiteSettings;
  uploading: boolean;
  onUpload: (file: File) => Promise<string | null>;
  onSave: (s: SiteSettings) => Promise<boolean>;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(form);
      }}
      className="card-surface p-6 space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Business Name (EN)">
          <input
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className={inputBaseClasses}
          />
        </Field>
        <Field label="Business Name (Hindi)">
          <input
            value={form.businessNameHi}
            onChange={(e) => setForm({ ...form, businessNameHi: e.target.value })}
            className={inputBaseClasses}
          />
        </Field>
        <Field label="Phone Number">
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className={inputBaseClasses}
          />
        </Field>
        <Field label="WhatsApp Number">
          <input
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className={inputBaseClasses}
          />
        </Field>
        <Field label="Email">
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputBaseClasses}
          />
        </Field>
        <Field label="Default Quotation Tax Rate (%)">
          <input
            type="number"
            min={0}
            max={50}
            step={0.5}
            value={form.defaultTaxRate}
            onChange={(e) =>
              setForm({ ...form, defaultTaxRate: Number(e.target.value) || 0 })
            }
            className={inputBaseClasses}
          />
        </Field>
      </div>

      <Field label="Business Address">
        <input
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className={inputBaseClasses}
        />
      </Field>

      <div className="border-t border-border pt-6 space-y-4">
        <h3 className="text-base font-bold text-fg">Owner Profile &amp; Real Photograph</h3>
        <div className="flex flex-wrap items-center gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={form.ownerPhotoUrl}
            alt="Owner preview"
            className="h-28 w-24 rounded-xl object-cover border border-border bg-dark-band"
          />
          <label className={buttonClasses("outline", "sm", "cursor-pointer")}>
            <Upload className="h-4 w-4" />
            <span>{uploading ? "Uploading…" : "Upload Real Owner Photo"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = await onUpload(file);
                if (url) setForm({ ...form, ownerPhotoUrl: url });
              }}
            />
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Owner Name">
            <input
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
              className={inputBaseClasses}
            />
          </Field>
          <Field label="Designation">
            <input
              value={form.ownerDesignation}
              onChange={(e) => setForm({ ...form, ownerDesignation: e.target.value })}
              className={inputBaseClasses}
            />
          </Field>
        </div>
        <Field label="Owner Bio (EN)">
          <textarea
            rows={3}
            value={form.ownerBio}
            onChange={(e) => setForm({ ...form, ownerBio: e.target.value })}
            className={inputBaseClasses}
          />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm text-fg cursor-pointer">
        <input
          type="checkbox"
          checked={form.isVerified}
          onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
          className="h-4 w-4 accent-[var(--primary)]"
        />
        Mark business details as verified (removes editable placeholder badges)
      </label>

      <Button type="submit" size="lg">
        Save Site &amp; Owner Settings
      </Button>
    </form>
  );
}

function QuotationsTab({
  quotations,
  defaultTaxRate,
  defaultTerms,
  onSave,
  onDelete,
  onPrint,
}: {
  quotations: Quotation[];
  defaultTaxRate: number;
  defaultTerms: string;
  onSave: (q: unknown) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onPrint: (q: Quotation) => void;
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerLocation, setCustomerLocation] = useState("Safidon");
  const [taxRate, setTaxRate] = useState(String(defaultTaxRate));
  const [terms, setTerms] = useState(defaultTerms);
  const [itemName, setItemName] = useState("");
  const [qty, setQty] = useState("1");
  const [unitPrice, setUnitPrice] = useState("0");
  const [items, setItems] = useState<Array<{ itemName: string; itemType: "product" | "service"; quantity: number; unitPrice: number }>>([]);

  const addItem = () => {
    if (!itemName.trim()) return;
    setItems([
      ...items,
      {
        itemName: itemName.trim(),
        itemType: "product",
        quantity: Number(qty) || 1,
        unitPrice: Number(unitPrice) || 0,
      },
    ]);
    setItemName("");
    setQty("1");
    setUnitPrice("0");
  };

  const subtotal = items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
  const tax = subtotal * ((Number(taxRate) || 0) / 100);

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-lg font-bold text-fg">Create New Quotation</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Field label="Customer Name">
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Phone">
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Location">
            <input value={customerLocation} onChange={(e) => setCustomerLocation(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Tax Rate (%) — configurable">
            <input type="number" min={0} max={50} value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className={inputBaseClasses} />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-bg-subtle p-3 rounded-xl border border-border">
          <div className="sm:col-span-6">
            <Field label="Line Item / Product / Service">
              <input value={itemName} onChange={(e) => setItemName(e.target.value)} className={inputBaseClasses} placeholder="e.g. 5kW TOPCon Solar System" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Qty">
              <input type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className={inputBaseClasses} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Unit Price (₹)">
              <input type="number" min={0} value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className={inputBaseClasses} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="button" variant="outline" className="w-full" onClick={addItem}>
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </div>

        {items.length > 0 && (
          <div className="space-y-1 text-sm">
            {items.map((it, i) => (
              <div key={`${it.itemName}-${i}`} className="flex justify-between items-center py-1.5 border-b border-border">
                <span>{it.itemName} × {it.quantity}</span>
                <span className="font-semibold">{formatINR(it.quantity * it.unitPrice)}</span>
              </div>
            ))}
            <p className="text-right font-bold pt-2">
              Subtotal: {formatINR(subtotal)} | Tax: {formatINR(tax)} | Total: {formatINR(subtotal + tax)}
            </p>
          </div>
        )}

        <Field label="Terms & Conditions">
          <textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className={inputBaseClasses} />
        </Field>

        <Button
          disabled={!customerName || !customerPhone || items.length === 0}
          onClick={async () => {
            const ok = await onSave({
              customerName,
              customerPhone,
              customerLocation,
              taxRate: Number(taxRate) || 0,
              terms,
              status: "draft",
              items,
            });
            if (ok) {
              setCustomerName("");
              setCustomerPhone("");
              setItems([]);
            }
          }}
        >
          Save Quotation
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quotations.map((q) => (
          <div key={q.id} className="card-surface p-5 space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div>
                <p className="text-xs font-bold text-primary">{q.quoteNumber}</p>
                <p className="text-base font-bold text-fg">{q.customerName}</p>
                <p className="text-xs text-fg-muted">{q.customerLocation} • {q.customerPhone}</p>
              </div>
              <Badge tone="neutral">
                {QUOTATION_STATUS_OPTIONS.find((s) => s.value === q.status)?.label || q.status}
              </Badge>
            </div>
            <p className="text-lg font-extrabold text-fg">{formatINR(q.total)}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => onPrint(q)}>
                <Printer className="h-4 w-4" /> Print / PDF
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => window.confirm("Delete quotation?") && onDelete(q.id)}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function KnowledgeTab({
  notes,
  onSave,
  onDelete,
}: {
  notes: KnowledgeNote[];
  onSave: (n: unknown) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Technology Developments");
  const [summary, setSummary] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [isVerified, setIsVerified] = useState(false);

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <p className="text-xs text-fg-muted">
          Private owner research workspace. Clearly separate verified industry sources from personal notes &amp; observations.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Field label="Topic Title">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Category">
            <input value={category} onChange={(e) => setCategory(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Priority">
            <select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)} className={inputBaseClasses}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </Field>
        </div>
        <Field label="Summary / Personal Research Note">
          <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className={inputBaseClasses} />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <input
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="Optional official source URL (https://...)"
            className={cn(inputBaseClasses, "max-w-md")}
          />
          <label className="flex items-center gap-2 text-xs text-fg cursor-pointer">
            <input type="checkbox" checked={isVerified} onChange={(e) => setIsVerified(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
            Verified source
          </label>
          <Button
            disabled={!title.trim() || !summary.trim()}
            onClick={async () => {
              const ok = await onSave({
                title,
                category,
                summary,
                notes: "",
                tags: [],
                sourceUrl,
                publishedDate: new Date().toISOString().slice(0, 10),
                lastReviewedDate: new Date().toISOString().slice(0, 10),
                priority,
                isVerified,
                isRead: false,
                isBookmarked: false,
              });
              if (ok) {
                setTitle("");
                setSummary("");
                setSourceUrl("");
              }
            }}
          >
            <Plus className="h-4 w-4" /> Add Research Note
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notes.map((n) => {
          const safe = safeExternalUrl(n.sourceUrl);
          return (
            <div key={n.id} className="card-surface p-5 space-y-2.5">
              <div className="flex justify-between items-start gap-2">
                <div className="flex gap-1.5 flex-wrap">
                  <Badge tone="neutral">{n.category}</Badge>
                  <Badge tone={n.isVerified ? "primary" : "warn"}>
                    {n.isVerified ? "Verified" : "Personal Note"}
                  </Badge>
                  <Badge tone="accent">{n.priority}</Badge>
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onSave({ ...n, isBookmarked: !n.isBookmarked })}
                    title="Bookmark"
                  >
                    <Bookmark
                      className={cn(
                        "h-4 w-4",
                        n.isBookmarked && "fill-amber-500 text-amber-500"
                      )}
                    />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => window.confirm("Delete note?") && onDelete(n.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
              <h3 className="font-bold text-fg text-sm">{n.title}</h3>
              <p className="text-xs text-fg-muted leading-relaxed">{n.summary}</p>
              <div className="flex justify-between items-center pt-2 text-[11px] text-fg-muted">
                <span>Reviewed: {n.lastReviewedDate}</span>
                {safe && (
                  <a href={safe} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline">
                    Source →
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SimpleCmsTab({
  title,
  items,
  categories,
  uploading,
  onUpload,
  onSave,
  onDelete,
  mode,
}: {
  title: string;
  items: Array<Product | Project | TeamMember>;
  categories?: ProductCategory[];
  uploading: boolean;
  onUpload: (f: File) => Promise<string | null>;
  onSave: (payload: unknown) => Promise<boolean>;
  onDelete?: (id: string) => Promise<boolean>;
  mode: "products" | "projects" | "team";
}) {
  const [name, setName] = useState("");
  const [meta, setMeta] = useState("");
  const [desc, setDesc] = useState("");
  const [photo, setPhoto] = useState(
    mode === "products"
      ? "/images/product-panel.jpg"
      : mode === "projects"
      ? "/images/project-placeholder.svg"
      : "/images/owner-placeholder.svg"
  );

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-fg">Add New {title} Entry</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={mode === "projects" ? "Project Title" : "Name"}>
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field
            label={
              mode === "products"
                ? "Brand"
                : mode === "projects"
                ? "Location (e.g. Safidon)"
                : "Designation"
            }
          >
            <input value={meta} onChange={(e) => setMeta(e.target.value)} className={inputBaseClasses} />
          </Field>
        </div>
        <Field label="Description">
          <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} className={inputBaseClasses} />
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <label className={buttonClasses("outline", "sm", "cursor-pointer")}>
            <Upload className="h-4 w-4" />
            <span>{uploading ? "Uploading…" : "Upload Photo"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const url = await onUpload(f);
                if (url) setPhoto(url);
              }}
            />
          </label>
          <Button
            disabled={!name.trim() || !desc.trim()}
            onClick={async () => {
              let payload: unknown;
              if (mode === "products") {
                payload = {
                  categoryId: categories?.[0]?.id || "cat-panels",
                  name,
                  nameHi: name,
                  brand: meta || "Confirm Brand",
                  shortDescription: desc,
                  shortDescriptionHi: desc,
                  imageUrl: photo,
                  status: "published",
                  priceLabel: "Request a Quote",
                };
              } else if (mode === "projects") {
                payload = {
                  title: name,
                  titleHi: name,
                  location: meta || "Safidon",
                  projectType: "residential",
                  description: desc,
                  descriptionHi: desc,
                  images: [photo],
                  isPlaceholder: false,
                  status: "published",
                };
              } else {
                payload = {
                  name,
                  designation: meta || "Team Member",
                  designationHi: meta || "Team Member",
                  bio: desc,
                  bioHi: desc,
                  photoUrl: photo,
                  isPlaceholder: false,
                  isActive: true,
                };
              }
              const ok = await onSave(payload);
              if (ok) {
                setName("");
                setMeta("");
                setDesc("");
              }
            }}
          >
            <Plus className="h-4 w-4" /> Add Entry
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const itemTitle = "name" in item ? item.name : item.title;
          const img =
            "imageUrl" in item
              ? item.imageUrl
              : "images" in item
              ? item.images[0]
              : item.photoUrl;
          return (
            <div key={item.id} className="card-surface overflow-hidden flex flex-col">
              <div className="aspect-[16/10] bg-bg-subtle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={itemTitle} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-fg">{itemTitle}</p>
                  {"isPlaceholder" in item && item.isPlaceholder && (
                    <Badge tone="warn" className="mt-1">Placeholder</Badge>
                  )}
                </div>
                {onDelete && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="self-end"
                    onClick={() => window.confirm("Delete this item?") && onDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" /> Delete
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StaffTab({
  staff,
  onCreate,
}: {
  staff: AdminUser[];
  onCreate: (s: unknown) => Promise<boolean>;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [role, setRole] = useState<"admin" | "manager" | "employee">("employee");
  const [password, setPassword] = useState("");

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 space-y-4">
        <h2 className="text-base font-bold text-fg">Provision Role-Based Staff Account</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field label="Full Name">
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Designation">
            <input value={designation} onChange={(e) => setDesignation(e.target.value)} className={inputBaseClasses} />
          </Field>
          <Field label="Role">
            <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className={inputBaseClasses}>
              <option value="employee">Employee (assigned leads only)</option>
              <option value="manager">Manager (CRM + Quotes + Projects)</option>
              <option value="admin">Admin (Full CMS + Operations)</option>
            </select>
          </Field>
          <Field label="Temp Password (min 10 chars)">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputBaseClasses} />
          </Field>
        </div>
        <Button
          disabled={!fullName || !email || password.length < 10}
          onClick={async () => {
            const ok = await onCreate({ fullName, email, designation, role, password });
            if (ok) {
              setFullName("");
              setEmail("");
              setDesignation("");
              setPassword("");
            }
          }}
        >
          Create Account
        </Button>
      </div>

      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bg-subtle border-b border-border text-left text-xs uppercase text-fg-muted">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Designation</th>
              <th className="p-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {staff.map((u) => (
              <tr key={u.id}>
                <td className="p-3 font-medium text-fg">{u.fullName}</td>
                <td className="p-3 text-fg-muted">{u.email}</td>
                <td className="p-3 text-fg-muted">{u.designation}</td>
                <td className="p-3"><Badge tone="primary">{u.role}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
