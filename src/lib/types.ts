export type Language = "en" | "hi";
export type ThemeMode = "light" | "dark" | "system";
export type UserRole = "owner" | "admin" | "manager" | "employee";
export type PublishStatus = "draft" | "published" | "archived";
export type ArticleType = "news" | "technology" | "policy" | "guide";
export type TechMaturity = "commercial" | "emerging" | "research";
export type ProjectStatus = "planned" | "in_progress" | "commissioned" | "completed";
export type LeadStatus =
  | "new"
  | "contacted"
  | "follow_up"
  | "site_visit_scheduled"
  | "quotation_sent"
  | "converted"
  | "lost";
export type QuotationStatus = "draft" | "sent" | "approved" | "rejected" | "expired";

export interface SiteSettings {
  id: string;
  businessName: string;
  businessNameHi: string;
  tagline: string;
  taglineHi: string;
  logoUrl: string | null;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  addressHi: string;
  workingHours: string;
  workingHoursHi: string;
  ownerName: string;
  ownerDesignation: string;
  ownerDesignationHi: string;
  ownerBio: string;
  ownerBioHi: string;
  ownerPhilosophy: string;
  ownerPhilosophyHi: string;
  ownerPhotoUrl: string;
  defaultLanguage: Language;
  defaultTheme: ThemeMode;
  defaultTaxRate: number;
  quotationTerms: string;
  seoTitle: string;
  seoDescription: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  featureFlags: {
    showTestimonials: boolean;
    showVideos: boolean;
    showCalculator: boolean;
    showNews: boolean;
  };
  isVerified: boolean;
  updatedAt: string;
}

export interface ServiceArea {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  district: string;
  state: string;
  summary: string;
  summaryHi: string;
  isActive: boolean;
  isConfirmed: boolean;
  sortOrder: number;
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  nameHi: string;
  brand: string;
  shortDescription: string;
  shortDescriptionHi: string;
  imageUrl: string;
  efficiency: string;
  capacity: string;
  warranty: string;
  priceLabel: string;
  specs: Record<string, string>;
  applications: string[];
  advantages: string[];
  limitations: string[];
  datasheetUrl: string | null;
  availability: "available" | "on_order" | "confirm_with_team";
  isFeatured: boolean;
  isVerified: boolean;
  status: PublishStatus;
  sortOrder: number;
  updatedAt: string;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  shortDescription: string;
  shortDescriptionHi: string;
  overview: string;
  overviewHi: string;
  whoNeedsIt: string;
  howItWorks: string;
  benefits: string[];
  requirements: string[];
  processSteps: string[];
  faqs: Array<{ q: string; a: string }>;
  imageUrl: string;
  iconName: string;
  isEnabled: boolean;
  isFeatured: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  designationHi: string;
  bio: string;
  bioHi: string;
  responsibilities: string[];
  photoUrl: string;
  isActive: boolean;
  isPlaceholder: boolean;
  sortOrder: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  titleHi: string;
  location: string;
  projectType: "residential" | "commercial" | "industrial" | "agricultural";
  capacityKw: number | null;
  installationDate: string | null;
  completionDate: string | null;
  projectStatus: ProjectStatus;
  equipmentUsed: string[];
  images: string[];
  description: string;
  descriptionHi: string;
  verifiedGenerationNote: string | null;
  customerReference?: string;
  assignedTeam?: string;
  internalNotes?: string;
  isFeatured: boolean;
  isPlaceholder: boolean;
  status: PublishStatus;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  customerName: string;
  location: string;
  quote: string;
  quoteHi: string;
  projectType: string;
  hasCustomerConsent: boolean;
  status: PublishStatus;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  questionHi: string;
  answer: string;
  answerHi: string;
  sortOrder: number;
  status: PublishStatus;
}

export interface Article {
  id: string;
  slug: string;
  contentType: ArticleType;
  category: string;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  body: string;
  bodyHi: string;
  simpleExplanation?: string;
  technicalExplanation?: string;
  businessRelevance?: string;
  advantages: string[];
  limitations: string[];
  maturity?: TechMaturity;
  eligibility?: string;
  audienceType?: "residential" | "commercial" | "both";
  sourceName: string;
  sourceUrl: string;
  lastVerifiedDate: string;
  publishedDate: string;
  imageUrl: string;
  isFeatured: boolean;
  status: PublishStatus;
  updatedAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  titleHi: string;
  category: string;
  youtubeUrl: string;
  channelName: string;
  description: string;
  status: PublishStatus;
}

export interface LeadActivity {
  id: string;
  authorName: string;
  activityType: "note" | "status_change" | "call" | "visit" | "quote";
  note: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  location: string;
  customerType: "residential" | "commercial" | "industrial" | "agricultural";
  serviceRequired: string;
  monthlyBill: number | null;
  message: string;
  consentGiven: boolean;
  source: string;
  status: LeadStatus;
  assignedTo: string | null;
  followUpDate: string | null;
  internalNotes: string;
  activities: LeadActivity[];
  createdAt: string;
  updatedAt: string;
}

export interface QuotationItem {
  id: string;
  itemName: string;
  itemType: "product" | "service";
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  leadId: string | null;
  customerName: string;
  customerPhone: string;
  customerLocation: string;
  taxRate: number;
  subtotal: number;
  taxAmount: number;
  total: number;
  terms: string;
  validUntil: string | null;
  status: QuotationStatus;
  items: QuotationItem[];
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeNote {
  id: string;
  title: string;
  category: string;
  summary: string;
  notes: string;
  tags: string[];
  sourceUrl: string;
  publishedDate: string;
  lastReviewedDate: string;
  priority: "low" | "medium" | "high";
  isVerified: boolean;
  isRead: boolean;
  isBookmarked: boolean;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  designation: string;
  isActive: boolean;
}

export interface StoreDatabase {
  settings: SiteSettings;
  serviceAreas: ServiceArea[];
  productCategories: ProductCategory[];
  products: Product[];
  services: Service[];
  teamMembers: TeamMember[];
  projects: Project[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  articles: Article[];
  videos: VideoItem[];
  leads: Lead[];
  quotations: Quotation[];
  knowledgeNotes: KnowledgeNote[];
}
