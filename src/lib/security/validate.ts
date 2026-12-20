import { z } from "zod";

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or local path" }
  );

export const leadSubmitSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s\-()]{10,18}$/, "Please enter a valid phone number"),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  location: z.string().trim().min(2, "Please enter your city/village").max(120),
  customerType: z.enum(["residential", "commercial", "industrial", "agricultural"]),
  serviceRequired: z.string().trim().min(2, "Please choose a service").max(120),
  monthlyBill: z.coerce
    .number()
    .min(0)
    .max(50000000)
    .optional()
    .nullable(),
  message: z.string().trim().max(1500).optional().default(""),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: "Please confirm permission to be contacted" }),
  }),
  source: z.string().trim().max(60).optional().default("website_form"),
  // Honeypot anti-spam field — must be empty
  website: z.string().max(0).optional().default(""),
});

export const leadUpdateSchema = z.object({
  status: z
    .enum([
      "new",
      "contacted",
      "follow_up",
      "site_visit_scheduled",
      "quotation_sent",
      "converted",
      "lost",
    ])
    .optional(),
  assignedTo: z.string().trim().max(100).nullable().optional(),
  followUpDate: z.string().trim().max(30).nullable().optional(),
  internalNotes: z.string().trim().max(4000).optional(),
  newActivityNote: z.string().trim().max(1000).optional(),
  newActivityType: z
    .enum(["note", "status_change", "call", "visit", "quote"])
    .optional(),
});

export const productSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().trim().min(1),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(2).max(160),
  nameHi: z.string().trim().min(1).max(200),
  brand: z.string().trim().max(100).default(""),
  shortDescription: z.string().trim().min(4).max(600),
  shortDescriptionHi: z.string().trim().min(1).max(800),
  imageUrl: safeUrlSchema.default("/images/product-panel.jpg"),
  efficiency: z.string().trim().max(80).default(""),
  capacity: z.string().trim().max(80).default(""),
  warranty: z.string().trim().max(120).default(""),
  priceLabel: z.string().trim().max(80).default("Request a Quote"),
  availability: z.enum(["available", "on_order", "confirm_with_team"]).default("confirm_with_team"),
  isFeatured: z.boolean().default(false),
  isVerified: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  applications: z.array(z.string().trim().max(120)).default([]),
  advantages: z.array(z.string().trim().max(240)).default([]),
  limitations: z.array(z.string().trim().max(240)).default([]),
  specs: z.record(z.string(), z.string()).default({}),
  datasheetUrl: safeUrlSchema.nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const serviceSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(160),
  nameHi: z.string().trim().min(1).max(200),
  shortDescription: z.string().trim().min(4).max(400),
  shortDescriptionHi: z.string().trim().min(1).max(600),
  overview: z.string().trim().min(4).max(3000),
  overviewHi: z.string().trim().max(3000).default(""),
  whoNeedsIt: z.string().trim().max(1000).default(""),
  howItWorks: z.string().trim().max(1500).default(""),
  benefits: z.array(z.string().trim().max(300)).default([]),
  requirements: z.array(z.string().trim().max(300)).default([]),
  processSteps: z.array(z.string().trim().max(300)).default([]),
  imageUrl: safeUrlSchema.default("/images/hero-solar-home.jpg"),
  iconName: z.string().trim().max(40).default("Sun"),
  isEnabled: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const projectSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(160),
  titleHi: z.string().trim().max(200).default(""),
  location: z.string().trim().min(2).max(120),
  projectType: z.enum(["residential", "commercial", "industrial", "agricultural"]),
  capacityKw: z.coerce.number().min(0).max(100000).nullable().optional(),
  installationDate: z.string().trim().max(30).nullable().optional(),
  completionDate: z.string().trim().max(30).nullable().optional(),
  projectStatus: z.enum(["planned", "in_progress", "commissioned", "completed"]).default("planned"),
  equipmentUsed: z.array(z.string().trim().max(120)).default([]),
  images: z.array(safeUrlSchema).default([]),
  description: z.string().trim().min(4).max(3000),
  descriptionHi: z.string().trim().max(3000).default(""),
  verifiedGenerationNote: z.string().trim().max(400).nullable().optional(),
  customerReference: z.string().trim().max(160).optional(),
  assignedTeam: z.string().trim().max(160).optional(),
  internalNotes: z.string().trim().max(2000).optional(),
  isFeatured: z.boolean().default(false),
  isPlaceholder: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const teamMemberSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  designation: z.string().trim().min(2).max(120),
  designationHi: z.string().trim().max(160).default(""),
  bio: z.string().trim().max(1000).default(""),
  bioHi: z.string().trim().max(1200).default(""),
  responsibilities: z.array(z.string().trim().max(200)).default([]),
  photoUrl: safeUrlSchema.default("/images/owner-placeholder.svg"),
  isActive: z.boolean().default(true),
  isPlaceholder: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const articleSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/),
  contentType: z.enum(["news", "technology", "policy", "guide"]),
  category: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(200),
  titleHi: z.string().trim().max(240).default(""),
  summary: z.string().trim().min(4).max(600),
  summaryHi: z.string().trim().max(800).default(""),
  body: z.string().trim().min(4).max(12000),
  bodyHi: z.string().trim().max(12000).default(""),
  simpleExplanation: z.string().trim().max(2000).optional(),
  technicalExplanation: z.string().trim().max(3000).optional(),
  businessRelevance: z.string().trim().max(1500).optional(),
  advantages: z.array(z.string().trim().max(300)).default([]),
  limitations: z.array(z.string().trim().max(300)).default([]),
  maturity: z.enum(["commercial", "emerging", "research"]).optional(),
  eligibility: z.string().trim().max(2000).optional(),
  audienceType: z.enum(["residential", "commercial", "both"]).optional(),
  sourceName: z.string().trim().max(160).default(""),
  sourceUrl: safeUrlSchema.default(""),
  lastVerifiedDate: z.string().trim().max(30).default(""),
  publishedDate: z.string().trim().max(30).default(""),
  imageUrl: safeUrlSchema.default("/images/solar-engineering.jpg"),
  isFeatured: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const quotationSchema = z.object({
  id: z.string().optional(),
  leadId: z.string().trim().nullable().optional(),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(7).max(24),
  customerLocation: z.string().trim().min(2).max(160),
  taxRate: z.coerce.number().min(0).max(50).default(0),
  terms: z.string().trim().max(3000).default(""),
  validUntil: z.string().trim().max(30).nullable().optional(),
  status: z.enum(["draft", "sent", "approved", "rejected", "expired"]).default("draft"),
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        itemName: z.string().trim().min(1).max(200),
        itemType: z.enum(["product", "service"]).default("product"),
        quantity: z.coerce.number().positive().max(100000),
        unitPrice: z.coerce.number().min(0).max(100000000),
      })
    )
    .min(1, "Add at least one line item"),
});

export const knowledgeNoteSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(2).max(1000),
  notes: z.string().trim().max(8000).default(""),
  tags: z.array(z.string().trim().max(40)).default([]),
  sourceUrl: safeUrlSchema.default(""),
  publishedDate: z.string().trim().max(30).default(""),
  lastReviewedDate: z.string().trim().max(30).default(""),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  isVerified: z.boolean().default(false),
  isRead: z.boolean().default(false),
  isBookmarked: z.boolean().default(false),
});

export const siteSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  businessNameHi: z.string().trim().min(1).max(200),
  tagline: z.string().trim().max(240),
  taglineHi: z.string().trim().max(300),
  logoUrl: safeUrlSchema.nullable().optional(),
  phone: z.string().trim().max(30).default(""),
  whatsapp: z.string().trim().max(30).default(""),
  email: z.string().trim().max(160).default(""),
  address: z.string().trim().max(300).default(""),
  addressHi: z.string().trim().max(360).default(""),
  workingHours: z.string().trim().max(120).default(""),
  workingHoursHi: z.string().trim().max(160).default(""),
  ownerName: z.string().trim().min(2).max(120),
  ownerDesignation: z.string().trim().max(160),
  ownerDesignationHi: z.string().trim().max(200),
  ownerBio: z.string().trim().max(2000),
  ownerBioHi: z.string().trim().max(2400),
  ownerPhilosophy: z.string().trim().max(1500).default(""),
  ownerPhilosophyHi: z.string().trim().max(1800).default(""),
  ownerPhotoUrl: safeUrlSchema.default("/images/owner-placeholder.svg"),
  defaultLanguage: z.enum(["en", "hi"]).default("en"),
  defaultTheme: z.enum(["light", "dark", "system"]).default("system"),
  defaultTaxRate: z.coerce.number().min(0).max(50).default(0),
  quotationTerms: z.string().trim().max(3000).default(""),
  seoTitle: z.string().trim().max(160).default(""),
  seoDescription: z.string().trim().max(320).default(""),
  socialLinks: z
    .object({
      facebook: safeUrlSchema.optional(),
      instagram: safeUrlSchema.optional(),
      youtube: safeUrlSchema.optional(),
      linkedin: safeUrlSchema.optional(),
    })
    .default({}),
  featureFlags: z
    .object({
      showTestimonials: z.boolean().default(true),
      showVideos: z.boolean().default(true),
      showCalculator: z.boolean().default(true),
      showNews: z.boolean().default(true),
    })
    .default({
      showTestimonials: true,
      showVideos: true,
      showCalculator: true,
      showNews: true,
    }),
  isVerified: z.boolean().default(false),
});

export function csvSafeCell(value: unknown): string {
  const str = String(value ?? "");
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replaceAll('"', '""')}"`;
}
