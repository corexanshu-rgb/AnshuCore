export type CeramicAccent = "blue" | "green" | "pink" | "red" | "slate";

export type StudioIconName =
  | "Home"
  | "Globe"
  | "Smartphone"
  | "User"
  | "Mail"
  | "MapPin"
  | "LifeBuoy"
  | "Layers"
  | "Code2"
  | "Cpu"
  | "Sparkles"
  | "ShieldCheck"
  | "Building2"
  | "BookOpen"
  | "Zap"
  | "Terminal"
  | "Compass"
  | "Database"
  | "MessageCircle";

export type HomeSectionId =
  | "hero"
  | "websites"
  | "apks"
  | "services"
  | "mainpuri_seo"
  | "quote_builder"
  | "reviews";

export type SectionLayoutVariant =
  | "default"
  | "staggered-editorial"
  | "clean-grid"
  | "asymmetric-spotlight";

export interface HomeSectionConfig {
  id: HomeSectionId;
  label: string;
  enabled: boolean;
  order: number;
  variant?: SectionLayoutVariant;
}

export interface LayoutConfigSettings {
  sections: HomeSectionConfig[];
  hideEmptySections: boolean;
  ribbon3dEnabled: boolean;
  hero3dSlabEnabled: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  mobileLabel?: string;
  href: string;
  icon: StudioIconName;
  order: number;
  enabled: boolean;
  showInDesktopNav?: boolean;
  showInMobileDock: boolean;
}

export interface NavigationSettings {
  links: NavLinkItem[];
  ctaLabel: string;
  ctaHref: string;
}

export interface HeroSettings {
  availabilityText: string;
  showAvailabilityDot: boolean;
  headline: string;
  highlightText: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  trustLine: string;
  threeModeOneLabel: string;
  threeModeTwoLabel: string;
  desktopPreviewUrl: string;
  mobilePreviewUrl: string;
  previewMode: "live" | "image";
  previewFallbackImage: string;
  websitesEyebrow: string;
  websitesTitle: string;
  websitesSubtitle: string;
  apksEyebrow: string;
  apksTitle: string;
  apksSubtitle: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesSubtitle: string;
  reviewsEyebrow: string;
  reviewsTitle: string;
  visitLiveLabel: string;
  buildSimilarLabel: string;
  downloadApkLabel: string;
  detailsLabel: string;
}

export interface ServiceCapability {
  id: string;
  icon: StudioIconName;
  accent: CeramicAccent;
  badge: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface ServicesSettings {
  items: ServiceCapability[];
}

export interface MainpuriReason {
  id: string;
  title: string;
  description: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface MainpuriSeoSettings {
  eyebrow: string;
  headline: string;
  subheadline: string;
  homeTitle: string;
  homeDescription: string;
  homeCtaLabel: string;
  trustBadges: string[];
  areasTitle: string;
  areas: string[];
  reasons: MainpuriReason[];
  faqs: FaqEntry[];
  metaTitle: string;
  metaDescription: string;
}

export interface QuoteBuilderSettings {
  eyebrow: string;
  title: string;
  subtitle: string;
  serviceChips: string[];
  timelineChips: string[];
  budgetChips: string[];
  submitLabel: string;
  enableWhatsappButton: boolean;
  whatsappButtonLabel: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface AboutSettings {
  eyebrow: string;
  headline: string;
  subheadline: string;
  bio: string;
  vision: string;
  whatIDo: string[];
  whyChoose: string;
  processSteps: ProcessStep[];
}

export interface ApkCategoriesSettings {
  categories: string[];
}

export interface ProfileSettings {
  brandName: string;
  founderName: string;
  roleTitle: string;
  tagline: string;
  footerBio: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  showFloatingWhatsapp: boolean;
  showFloatingSupport: boolean;
  supportDrawerTitle: string;
  supportDrawerSubtitle: string;
  location: string;
  workingHours: string;
  copyrightText: string;
  social: {
    instagram: string;
    linkedin: string;
    twitter: string;
    youtube: string;
    telegram: string;
  };
}

export interface SeoLegalSettings {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalBase: string;
  ogImage: string;
  googleSiteVerification: string;
  supportFaqs: FaqEntry[];
  privacyLastUpdated: string;
  privacyContent: string;
  termsLastUpdated: string;
  termsContent: string;
}

export type SiteSettingsKey =
  | "layout_config"
  | "navigation"
  | "hero"
  | "services"
  | "mainpuri_seo"
  | "quote_builder"
  | "about"
  | "apk_categories"
  | "profile"
  | "seo_legal";

export interface SiteSettingsBundle {
  layout_config: LayoutConfigSettings;
  navigation: NavigationSettings;
  hero: HeroSettings;
  services: ServicesSettings;
  mainpuri_seo: MainpuriSeoSettings;
  quote_builder: QuoteBuilderSettings;
  about: AboutSettings;
  apk_categories: ApkCategoriesSettings;
  profile: ProfileSettings;
  seo_legal: SeoLegalSettings;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  year: string;
  summary: string;
  highlights: string[];
  tech_stack: string[];
  thumbnail_url: string;
  gallery_urls: string[];
  live_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApkChangelogEntry {
  version: string;
  date: string;
  notes: string;
}

export interface ApkItem {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  version: string;
  size_formatted: string;
  download_count: number;
  icon_url: string;
  screenshots: string[];
  features: string[];
  changelog: ApkChangelogEntry[];
  min_android: string;
  age_rating: string;
  developer: string;
  is_featured: boolean;
  published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  rating?: number | null;
  review_count?: number;
}

export interface AdminApkItem extends ApkItem {
  download_source_url: string;
  github_repo_private: string;
}

export type EnquirySource = "quote" | "contact" | "support";
export type EnquiryStatus = "New" | "In Progress" | "Replied" | "Archived";

export interface Enquiry {
  id: string;
  source: EnquirySource;
  name: string;
  email: string;
  phone: string;
  service: string;
  timeline: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at?: string;
}

export type ReviewStatus = "Pending" | "Approved" | "Rejected";

export interface Review {
  id: string;
  apk_slug: string;
  apk_name: string;
  user_name: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  created_at: string;
}

export interface PublicSitePayload {
  settings: SiteSettingsBundle;
  projects: Project[];
  apks: ApkItem[];
  reviews: Review[];
}
