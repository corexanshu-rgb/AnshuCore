import { getSupabaseClient } from "./supabase";
import { normalizePreviewUrl } from "./url";
import type {
  AboutSettings,
  ApkCategoriesSettings,
  ApkItem,
  HeroSettings,
  LayoutConfigSettings,
  MainpuriSeoSettings,
  NavigationSettings,
  ProfileSettings,
  Project,
  PublicSitePayload,
  Review,
  SeoLegalSettings,
  ServicesSettings,
  SiteSettingsBundle,
  QuoteBuilderSettings,
} from "./types";

export const DEFAULT_LAYOUT_CONFIG: LayoutConfigSettings = {
  sections: [
    { id: "hero", label: "Hero Stage", enabled: true, order: 1, variant: "default" },
    {
      id: "websites",
      label: "01 — Selected Work (Websites)",
      enabled: true,
      order: 2,
      variant: "staggered-editorial",
    },
    {
      id: "apks",
      label: "02 — Official APK Vault",
      enabled: true,
      order: 3,
      variant: "asymmetric-spotlight",
    },
    {
      id: "quote_builder",
      label: "03 — Start Your Project (Mainpuri + Quote Builder)",
      enabled: true,
      order: 4,
      variant: "default",
    },
    {
      id: "reviews",
      label: "Verified User Reviews (If Approved)",
      enabled: true,
      order: 5,
      variant: "clean-grid",
    },
    {
      id: "services",
      label: "Capabilities Grid (Optional)",
      enabled: false,
      order: 6,
      variant: "clean-grid",
    },
    {
      id: "mainpuri_seo",
      label: "Mainpuri Extra Banner (Optional)",
      enabled: false,
      order: 7,
      variant: "default",
    },
  ],
  hideEmptySections: true,
  ribbon3dEnabled: true,
  hero3dSlabEnabled: true,
};

export const DEFAULT_NAVIGATION: NavigationSettings = {
  links: [
    {
      id: "nav-home",
      label: "Home",
      href: "/",
      icon: "Home",
      order: 1,
      enabled: true,
      showInDesktopNav: false,
      showInMobileDock: true,
    },
    {
      id: "nav-projects",
      label: "Work",
      href: "/projects",
      icon: "Globe",
      order: 2,
      enabled: true,
      showInDesktopNav: true,
      showInMobileDock: true,
    },
    {
      id: "nav-apps",
      label: "APK Vault",
      mobileLabel: "APKs",
      href: "/apps",
      icon: "Smartphone",
      order: 3,
      enabled: true,
      showInDesktopNav: true,
      showInMobileDock: true,
    },
    {
      id: "nav-mainpuri",
      label: "Mainpuri",
      href: "/website-developer-in-mainpuri",
      icon: "MapPin",
      order: 4,
      enabled: true,
      showInDesktopNav: true,
      showInMobileDock: true,
    },
    {
      id: "nav-about",
      label: "About",
      href: "/about",
      icon: "User",
      order: 5,
      enabled: true,
      showInDesktopNav: true,
      showInMobileDock: false,
    },
    {
      id: "nav-contact",
      label: "Contact",
      href: "/contact",
      icon: "Mail",
      order: 6,
      enabled: true,
      showInDesktopNav: false,
      showInMobileDock: true,
    },
  ],
  ctaLabel: "Start a Project",
  ctaHref: "/contact",
};

export const DEFAULT_HERO_SETTINGS: HeroSettings = {
  availabilityText: "Available • Mainpuri & Worldwide",
  showAvailabilityDot: true,
  headline: "Bespoke Websites & Android APKs",
  highlightText: "Android APKs",
  subheadline:
    "Direct full-stack engineering for custom Next.js websites, responsive SaaS web apps, and lightweight offline-first Android applications.",
  primaryCtaLabel: "Start a Project",
  primaryCtaHref: "/contact",
  secondaryCtaLabel: "WhatsApp Direct",
  secondaryCtaHref: "WHATSAPP_DIRECT",
  trustLine: "Direct Engineering • Mainpuri & Remote Worldwide",
  threeModeOneLabel: "Desktop Studio",
  threeModeTwoLabel: "Android Craft",
  desktopPreviewUrl: "",
  mobilePreviewUrl: "",
  previewMode: "live",
  previewFallbackImage: "",
  websitesEyebrow: "01 — SELECTED WORK",
  websitesTitle: "Featured Websites Built for Real Businesses",
  websitesSubtitle:
    "Live full-stack platforms built for clarity, low-latency speed, and reliable daily operations.",
  apksEyebrow: "02 — OFFICIAL APK VAULT",
  apksTitle: "Verified, Lightweight Android Packages",
  apksSubtitle:
    "Focused native builds engineered for smooth everyday performance without bloatware.",
  servicesEyebrow: "Capabilities",
  servicesTitle: "What I Build",
  servicesSubtitle:
    "Swiss-precision engineering across custom web software, business dashboards, and native Android apps.",
  reviewsEyebrow: "Community Feedback",
  reviewsTitle: "Verified User Reviews",
  visitLiveLabel: "Visit Live Site",
  buildSimilarLabel: "Build Similar",
  downloadApkLabel: "Download APK",
  detailsLabel: "Details",
};

export const DEFAULT_SERVICES_SETTINGS: ServicesSettings = {
  items: [
    {
      id: "srv-web",
      icon: "Globe",
      accent: "blue",
      badge: "Web Platforms",
      title: "Next.js Websites & SaaS",
      description:
        "Fast, mobile-first websites, admin dashboards, and custom web platforms engineered with modern server architecture and clean technical SEO.",
      deliverables: [
        "Responsive editorial interfaces",
        "Custom Supabase & Postgres workflows",
        "Technical SEO & Core Web Vitals",
      ],
    },
    {
      id: "srv-inst",
      icon: "Building2",
      accent: "green",
      badge: "Business Systems",
      title: "Custom Web Dashboards",
      description:
        "Dedicated management platforms tailored for growing startups, retail operations, and service businesses covering client workflows, invoicing, and analytics.",
      deliverables: [
        "Role-based staff accounts & ledgers",
        "Fast server-validated forms & exports",
        "Printable receipts & audit views",
      ],
    },
    {
      id: "srv-apk",
      icon: "Smartphone",
      accent: "pink",
      badge: "Android Craft",
      title: "Offline-First Android Apps",
      description:
        "Clean Android utilities built for low-connectivity reliability, local SQLite storage, and lightweight direct distribution.",
      deliverables: [
        "Fast offline SQLite sync",
        "Distraction-free light interfaces",
        "Signed direct APK updates",
      ],
    },
  ],
};

export const DEFAULT_MAINPURI_SEO: MainpuriSeoSettings = {
  eyebrow: "Regional Engineering Practice",
  headline: "Website & Software Developer in Mainpuri, Uttar Pradesh",
  subheadline:
    "Working directly with startups, local enterprises, healthcare clinics, and creators in Mainpuri and across India to ship dependable software without agency overhead.",
  homeTitle: "Website Developer in Mainpuri & Across India",
  homeDescription:
    "Direct local collaboration in Mainpuri paired with fast full-stack execution across Uttar Pradesh and remote worldwide.",
  homeCtaLabel: "Explore Mainpuri Services",
  trustBadges: [
    "Direct Developer",
    "Fast Local SEO",
    "WhatsApp Support",
  ],
  areasTitle: "Areas Served Across Mainpuri & Nearby Districts",
  areas: [
    "Mainpuri City & Station Road",
    "Bhongaon & Karhal",
    "Kishni & Bewar",
    "Ghiror & Kuraoli",
    "Etawah, Shikohabad & Agra Belt",
  ],
  reasons: [
    {
      id: "reason-1",
      title: "Zero Agency Middlemen",
      description:
        "Speak directly with the engineer writing your frontend, database schema, and mobile code.",
    },
    {
      id: "reason-2",
      title: "Built for Real Indian Bandwidth",
      description:
        "Pages and Android apps stay responsive even on modest 4G connections and budget Android phones.",
    },
    {
      id: "reason-3",
      title: "Full Ownership & Long-Term Care",
      description:
        "Clean hosting architecture with reliable backups, domain configuration, and direct ongoing support.",
    },
  ],
  faqs: [
    {
      id: "mp-faq-1",
      question: "Kya Mainpuri me business, startup ya service brand ke liye website aur software ban sakta hai?",
      answer:
        "Haan, AnshuCore Mainpuri aur aas-paas ke areas me local businesses, clinics, startups aur service brands ke liye custom websites, web dashboards aur Android apps banata hai.",
    },
    {
      id: "mp-faq-2",
      question: "Website ya app banwane ke liye studio se directly kaise connect karein?",
      answer:
        "Aap Contact page, Quote Builder ya Support drawer se apna requirement bhej sakte hain. Direct consultation ke baad clear timeline aur scope share kiya jata hai.",
    },
    {
      id: "mp-faq-3",
      question: "Kya project complete hone ke baad updates aur maintenance support milta hai?",
      answer:
        "Haan, deployment ke baad bug fixes, content updates aur regular backups ke liye ongoing support available rehta hai.",
    },
  ],
  metaTitle: "Website Developer in Mainpuri, UP | Web & Android Engineering",
  metaDescription:
    "Hire an independent website, custom software, and Android app developer in Mainpuri, Uttar Pradesh for startups, clinics, and growing businesses.",
};

export const DEFAULT_QUOTE_BUILDER: QuoteBuilderSettings = {
  eyebrow: "03 — START YOUR PROJECT",
  title: "Project Quote Builder",
  subtitle:
    "Select your target deliverables and timeline to send a structured project scope directly.",
  serviceChips: [
    "Business Website",
    "Custom Web / SaaS",
    "Full-Stack Dashboard",
    "Android APK",
  ],
  timelineChips: [
    "Urgent (1–2 Weeks)",
    "Standard (3–4 Weeks)",
    "Flexible Scope",
  ],
  budgetChips: [
    "Starter Build",
    "Growth Platform",
    "Full Custom System",
    "Discuss Together",
  ],
  submitLabel: "Send Project Scope",
  enableWhatsappButton: true,
  whatsappButtonLabel: "Discuss on WhatsApp",
};

export const DEFAULT_ABOUT_SETTINGS: AboutSettings = {
  eyebrow: "About Studio",
  headline: "Independent software craft focused on lasting utility.",
  subheadline:
    "AnshuCore partners directly with founders, creators, and growing teams to build calm, dependable web platforms and Android software.",
  bio: "Based in Mainpuri, Uttar Pradesh, AnshuCore focuses on writing clear, maintainable web applications and offline-capable Android tools. Rather than outsourcing or using heavy templates, every project is architected intentionally around real day-to-day workflows.",
  vision:
    "To make modern, reliable websites and custom digital tools accessible without confusing complexity or inflated agency costs.",
  whatIDo: [
    "Custom responsive websites built on Next.js & TypeScript",
    "Role-based web applications & Supabase database systems",
    "Fast business dashboards & direct admin workflows",
    "Lightweight native Android utilities",
  ],
  whyChoose:
    "Direct engineer-to-client collaboration, calm all-light interfaces, and honest long-term maintenance.",
  processSteps: [
    {
      number: "01",
      title: "Discovery & Scope",
      description:
        "Define core workflows, user roles, pages, and realistic launch milestones.",
    },
    {
      number: "02",
      title: "Modular Engineering",
      description:
        "Build accessible frontend interfaces paired with strict server-side API validation.",
    },
    {
      number: "03",
      title: "Launch & Continuity",
      description:
        "Deploy cleanly with SEO hygiene, speed tuning, and ongoing support.",
    },
  ],
};

export const DEFAULT_APK_CATEGORIES: ApkCategoriesSettings = {
  categories: ["Education", "Productivity", "Utilities", "Developer Tools", "Other"],
};

/**
 * Notice: phone and whatsappNumber start intentionally blank (never seeded with placeholder digits).
 * Admin sets real numbers in /hackertrac -> Footer & Contact tab.
 */
export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
  brandName: "AnshuCore",
  founderName: "Anshu",
  roleTitle: "Independent Full-Stack & Android Engineer",
  tagline: "Ceramic-Clean Web Platforms & Android Craft",
  footerBio:
    "Independent software studio in Mainpuri engineering modern websites, custom SaaS systems, and reliable Android applications.",
  email: "corexanshu@gmail.com",
  phone: "",
  whatsappNumber: "",
  whatsappDefaultMessage: "Hi Anshu, I'd like to discuss a website or app project.",
  showFloatingWhatsapp: true,
  showFloatingSupport: true,
  supportDrawerTitle: "Quick Support",
  supportDrawerSubtitle:
    "Have a question about an APK download, live website, or upcoming build? Write directly below.",
  location: "Mainpuri, Uttar Pradesh, India",
  workingHours: "Mon – Sat, 10:00 AM – 7:00 PM IST",
  copyrightText: "AnshuCore. All rights reserved.",
  social: {
    instagram: "",
    linkedin: "",
    twitter: "",
    youtube: "",
    telegram: "",
  },
};

export const DEFAULT_SEO_LEGAL_SETTINGS: SeoLegalSettings = {
  siteTitle: "AnshuCore — Web Platforms, Custom Software & Android Apps",
  metaDescription:
    "AnshuCore builds fast websites, custom full-stack web software, responsive SaaS dashboards, and direct Android applications from Mainpuri, India.",
  keywords:
    "AnshuCore, website developer Mainpuri, custom web software India, Android app developer, Next.js web developer",
  canonicalBase: "https://anshucore.in",
  ogImage: "/assets/anshucore-og.png",
  googleSiteVerification: "",
  supportFaqs: [
    {
      id: "sup-1",
      question: "How do I install a direct Android APK safely?",
      answer:
        "Download the APK from the official AnshuCore APK Vault page, tap the file in your Android Downloads folder, and allow browser installation when prompted.",
    },
    {
      id: "sup-2",
      question: "How do I start a new website or software build?",
      answer:
        "Use the Project Quote Builder on the homepage or the Contact form to share your requirements and target timeline.",
    },
  ],
  privacyLastUpdated: "December 2026",
  privacyContent:
    "1. Minimal Data Collection\nAnshuCore collects only information voluntarily submitted through our Quote Builder, Contact form, Quick Support drawer, or Community Review form.\n\n2. Zero Ad Tracking\nWe do not run cross-site ad pixels, third-party ad networks, or sell submitted inquiry records.\n\n3. First-Party Analytics\nWe count anonymous aggregate path visits solely to understand page demand.\n\n4. Data Deletion Requests\nContact corexanshu@gmail.com to update or remove any inquiry you submitted.",
  termsLastUpdated: "December 2026",
  termsContent:
    "1. Acceptance\nBy browsing AnshuCore, submitting project enquiries, or downloading software listed in the APK Vault, you agree to these Terms of Service.\n\n2. Software Usage\nOfficial builds published by AnshuCore are supplied for legitimate personal or authorized institutional use.\n\n3. Custom Deliverables\nBespoke websites, dashboards, and Android applications follow mutually agreed project scopes regarding timeline, hosting, and ongoing maintenance.",
};

export const DEFAULT_SETTINGS: SiteSettingsBundle = {
  layout_config: DEFAULT_LAYOUT_CONFIG,
  navigation: DEFAULT_NAVIGATION,
  hero: DEFAULT_HERO_SETTINGS,
  services: DEFAULT_SERVICES_SETTINGS,
  mainpuri_seo: DEFAULT_MAINPURI_SEO,
  quote_builder: DEFAULT_QUOTE_BUILDER,
  about: DEFAULT_ABOUT_SETTINGS,
  apk_categories: DEFAULT_APK_CATEGORIES,
  profile: DEFAULT_PROFILE_SETTINGS,
  seo_legal: DEFAULT_SEO_LEGAL_SETTINGS,
};

function sanitizeSocialRecord(raw: unknown): ProfileSettings["social"] {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const clean = (val: unknown) => {
    if (typeof val !== "string") return "";
    const trimmed = val.trim();
    if (!trimmed) return "";
    // Server-side strip any code-host links so zero repo URLs ever leak to public components
    if (trimmed.toLowerCase().includes("github")) return "";
    return trimmed;
  };
  return {
    instagram: clean(input.instagram),
    linkedin: clean(input.linkedin),
    twitter: clean(input.twitter),
    youtube: clean(input.youtube),
    telegram: clean(input.telegram),
  };
}

function asString(val: unknown, fallback = ""): string {
  if (typeof val === "string") return val;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (val && typeof val === "object") {
    const obj = val as Record<string, unknown>;
    for (const k of ["label", "title", "name", "text", "value", "question", "answer"]) {
      if (typeof obj[k] === "string" && (obj[k] as string).trim()) {
        return obj[k] as string;
      }
    }
  }
  return fallback;
}

function toStringList(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr)) return fallback;
  return arr.map((item) => asString(item).trim()).filter(Boolean);
}

function cloneDefaultSettings(): SiteSettingsBundle {
  return JSON.parse(JSON.stringify(DEFAULT_SETTINGS)) as SiteSettingsBundle;
}

export function mergeSettingsRows(
  rows: Array<{ key: string; value: unknown }> | null | undefined
): SiteSettingsBundle {
  const merged = cloneDefaultSettings();
  if (!Array.isArray(rows)) return merged;

  for (const row of rows) {
    if (!row || typeof row.value !== "object" || row.value === null) continue;
    const val = row.value as Record<string, unknown>;

    switch (row.key) {
      case "layout_config": {
        const rawSections = Array.isArray(val.sections)
          ? val.sections.filter(
              (s): s is Record<string, unknown> =>
                Boolean(s && typeof s === "object")
            )
          : [];

        const seenIds = new Set<string>();
        const normalizedSaved = rawSections
          .map((s, idx) => {
            const rawId = asString(s.id, "hero");
            const canonicalId = (
              rawId === "quote_studio" ? "quote_builder" : rawId
            ) as LayoutConfigSettings["sections"][number]["id"];
            return {
              id: canonicalId,
              label: asString(s.label, canonicalId || `Section ${idx + 1}`),
              enabled: typeof s.enabled === "boolean" ? s.enabled : true,
              order: typeof s.order === "number" ? s.order : idx + 1,
              variant: asString(
                s.variant,
                "default"
              ) as LayoutConfigSettings["sections"][number]["variant"],
            };
          })
          .filter((sec) => {
            if (seenIds.has(sec.id)) return false;
            seenIds.add(sec.id);
            return true;
          });

        const maxOrder = normalizedSaved.reduce(
          (max, s) => Math.max(max, s.order),
          0
        );
        const missingDefaults = DEFAULT_LAYOUT_CONFIG.sections
          .filter((def) => !seenIds.has(def.id))
          .map((def, i) => ({
            ...def,
            order: maxOrder + i + 1,
          }));

        merged.layout_config = {
          hideEmptySections:
            typeof val.hideEmptySections === "boolean"
              ? val.hideEmptySections
              : merged.layout_config.hideEmptySections,
          ribbon3dEnabled:
            typeof val.ribbon3dEnabled === "boolean"
              ? val.ribbon3dEnabled
              : merged.layout_config.ribbon3dEnabled,
          hero3dSlabEnabled:
            typeof val.hero3dSlabEnabled === "boolean"
              ? val.hero3dSlabEnabled
              : merged.layout_config.hero3dSlabEnabled,
          sections:
            normalizedSaved.length > 0
              ? [...normalizedSaved, ...missingDefaults]
              : merged.layout_config.sections,
        };
        break;
      }
      case "navigation": {
        let enabledCounter = 0;
        merged.navigation = {
          ctaLabel: asString(val.ctaLabel, merged.navigation.ctaLabel),
          ctaHref: asString(val.ctaHref, merged.navigation.ctaHref),
          links: Array.isArray(val.links)
            ? val.links
                .filter(
                  (l): l is Record<string, unknown> =>
                    Boolean(l && typeof l === "object")
                )
                .map((l, idx) => {
                  const enabled =
                    typeof l.enabled === "boolean" ? l.enabled : true;
                  const enabledRank = enabled ? enabledCounter++ : 99;
                  return {
                    id: asString(l.id, `nav-${idx + 1}`),
                    label: asString(l.label, "Link"),
                    mobileLabel: asString(l.mobileLabel, ""),
                    href: asString(l.href, "/"),
                    icon: asString(
                      l.icon,
                      "Globe"
                    ) as NavigationSettings["links"][number]["icon"],
                    order: typeof l.order === "number" ? l.order : idx + 1,
                    enabled,
                    showInDesktopNav:
                      typeof l.showInDesktopNav === "boolean"
                        ? l.showInDesktopNav
                        : true,
                    showInMobileDock:
                      typeof l.showInMobileDock === "boolean"
                        ? l.showInMobileDock
                        : enabled && enabledRank < 5,
                  };
                })
            : merged.navigation.links,
        };
        break;
      }
      case "hero": {
        const rawDesktop = asString(
          val.desktopPreviewUrl,
          merged.hero.desktopPreviewUrl
        );
        const rawMobile = asString(
          val.mobilePreviewUrl,
          merged.hero.mobilePreviewUrl
        );
        merged.hero = {
          availabilityText: asString(val.availabilityText, merged.hero.availabilityText),
          showAvailabilityDot:
            typeof val.showAvailabilityDot === "boolean"
              ? val.showAvailabilityDot
              : merged.hero.showAvailabilityDot,
          headline: asString(val.headline, merged.hero.headline),
          highlightText: asString(val.highlightText, merged.hero.highlightText),
          subheadline: asString(val.subheadline, merged.hero.subheadline),
          primaryCtaLabel: asString(val.primaryCtaLabel, merged.hero.primaryCtaLabel),
          primaryCtaHref: asString(val.primaryCtaHref, merged.hero.primaryCtaHref),
          secondaryCtaLabel: asString(val.secondaryCtaLabel, merged.hero.secondaryCtaLabel),
          secondaryCtaHref: asString(val.secondaryCtaHref, merged.hero.secondaryCtaHref),
          trustLine: asString(val.trustLine, merged.hero.trustLine),
          threeModeOneLabel: asString(val.threeModeOneLabel, merged.hero.threeModeOneLabel),
          threeModeTwoLabel: asString(val.threeModeTwoLabel, merged.hero.threeModeTwoLabel),
          desktopPreviewUrl: rawDesktop ? normalizePreviewUrl(rawDesktop) || rawDesktop : "",
          mobilePreviewUrl: rawMobile ? normalizePreviewUrl(rawMobile) || rawMobile : "",
          previewMode: val.previewMode === "image" ? "image" : "live",
          previewFallbackImage: asString(
            val.previewFallbackImage,
            merged.hero.previewFallbackImage
          ),
          websitesEyebrow: asString(val.websitesEyebrow, merged.hero.websitesEyebrow),
          websitesTitle: asString(val.websitesTitle, merged.hero.websitesTitle),
          websitesSubtitle: asString(val.websitesSubtitle, merged.hero.websitesSubtitle),
          apksEyebrow: asString(val.apksEyebrow, merged.hero.apksEyebrow),
          apksTitle: asString(val.apksTitle, merged.hero.apksTitle),
          apksSubtitle: asString(val.apksSubtitle, merged.hero.apksSubtitle),
          servicesEyebrow: asString(val.servicesEyebrow, merged.hero.servicesEyebrow),
          servicesTitle: asString(val.servicesTitle, merged.hero.servicesTitle),
          servicesSubtitle: asString(val.servicesSubtitle, merged.hero.servicesSubtitle),
          reviewsEyebrow: asString(val.reviewsEyebrow, merged.hero.reviewsEyebrow),
          reviewsTitle: asString(val.reviewsTitle, merged.hero.reviewsTitle),
          visitLiveLabel: asString(val.visitLiveLabel, merged.hero.visitLiveLabel),
          buildSimilarLabel: asString(val.buildSimilarLabel, merged.hero.buildSimilarLabel),
          downloadApkLabel: asString(val.downloadApkLabel, merged.hero.downloadApkLabel),
          detailsLabel: asString(val.detailsLabel, merged.hero.detailsLabel),
        };
        break;
      }
      case "services":
        merged.services = {
          items: Array.isArray(val.items)
            ? val.items
                .filter(
                  (s): s is Record<string, unknown> =>
                    Boolean(s && typeof s === "object")
                )
                .map((s, idx) => ({
                  id: asString(s.id, `srv-${idx + 1}`),
                  icon: asString(
                    s.icon,
                    "Globe"
                  ) as ServicesSettings["items"][number]["icon"],
                  accent: asString(
                    s.accent,
                    "blue"
                  ) as ServicesSettings["items"][number]["accent"],
                  badge: asString(s.badge, "Service"),
                  title: asString(s.title, "Custom Software"),
                  description: asString(s.description, ""),
                  deliverables: toStringList(s.deliverables, []),
                }))
            : merged.services.items,
        };
        break;
      case "mainpuri_seo":
        merged.mainpuri_seo = {
          eyebrow: asString(val.eyebrow, merged.mainpuri_seo.eyebrow),
          headline: asString(val.headline, merged.mainpuri_seo.headline),
          subheadline: asString(val.subheadline, merged.mainpuri_seo.subheadline),
          homeTitle: asString(val.homeTitle, merged.mainpuri_seo.homeTitle),
          homeDescription: asString(val.homeDescription, merged.mainpuri_seo.homeDescription),
          homeCtaLabel: asString(val.homeCtaLabel, merged.mainpuri_seo.homeCtaLabel),
          trustBadges: toStringList(val.trustBadges, merged.mainpuri_seo.trustBadges),
          areasTitle: asString(val.areasTitle, merged.mainpuri_seo.areasTitle),
          areas: toStringList(val.areas, merged.mainpuri_seo.areas),
          reasons: Array.isArray(val.reasons)
            ? val.reasons
                .filter(
                  (r): r is Record<string, unknown> =>
                    Boolean(r && typeof r === "object")
                )
                .map((r, idx) => ({
                  id: asString(r.id, `reason-${idx + 1}`),
                  title: asString(r.title, ""),
                  description: asString(r.description, ""),
                }))
            : merged.mainpuri_seo.reasons,
          faqs: Array.isArray(val.faqs)
            ? val.faqs
                .filter(
                  (f): f is Record<string, unknown> =>
                    Boolean(f && typeof f === "object")
                )
                .map((f, idx) => ({
                  id: asString(f.id, `faq-${idx + 1}`),
                  question: asString(f.question, ""),
                  answer: asString(f.answer, ""),
                }))
            : merged.mainpuri_seo.faqs,
          metaTitle: asString(val.metaTitle, merged.mainpuri_seo.metaTitle),
          metaDescription: asString(val.metaDescription, merged.mainpuri_seo.metaDescription),
        };
        break;
      case "quote_builder":
        merged.quote_builder = {
          eyebrow: asString(val.eyebrow, merged.quote_builder.eyebrow),
          title: asString(val.title, merged.quote_builder.title),
          subtitle: asString(val.subtitle, merged.quote_builder.subtitle),
          serviceChips: toStringList(val.serviceChips, merged.quote_builder.serviceChips),
          timelineChips: toStringList(val.timelineChips, merged.quote_builder.timelineChips),
          budgetChips: toStringList(val.budgetChips, merged.quote_builder.budgetChips),
          submitLabel: asString(val.submitLabel, merged.quote_builder.submitLabel),
          enableWhatsappButton:
            typeof val.enableWhatsappButton === "boolean"
              ? val.enableWhatsappButton
              : merged.quote_builder.enableWhatsappButton,
          whatsappButtonLabel: asString(
            val.whatsappButtonLabel,
            merged.quote_builder.whatsappButtonLabel
          ),
        };
        break;
      case "about":
        merged.about = {
          eyebrow: asString(val.eyebrow, merged.about.eyebrow),
          headline: asString(val.headline, merged.about.headline),
          subheadline: asString(val.subheadline, merged.about.subheadline),
          bio: asString(val.bio, merged.about.bio),
          vision: asString(val.vision, merged.about.vision),
          whatIDo: toStringList(val.whatIDo, merged.about.whatIDo),
          whyChoose: asString(val.whyChoose, merged.about.whyChoose),
          processSteps: Array.isArray(val.processSteps)
            ? val.processSteps
                .filter(
                  (p): p is Record<string, unknown> =>
                    Boolean(p && typeof p === "object")
                )
                .map((p, idx) => ({
                  number: asString(p.number, String(idx + 1).padStart(2, "0")),
                  title: asString(p.title, ""),
                  description: asString(p.description, ""),
                }))
            : merged.about.processSteps,
        };
        break;
      case "apk_categories":
        merged.apk_categories = {
          categories: toStringList(val.categories, merged.apk_categories.categories),
        };
        break;
      case "profile":
        merged.profile = {
          brandName: asString(val.brandName, merged.profile.brandName),
          founderName: asString(val.founderName, merged.profile.founderName),
          roleTitle: asString(val.roleTitle, merged.profile.roleTitle),
          tagline: asString(val.tagline, merged.profile.tagline),
          footerBio: asString(val.footerBio, merged.profile.footerBio),
          email: asString(val.email, merged.profile.email),
          phone: asString(val.phone, merged.profile.phone),
          whatsappNumber: asString(val.whatsappNumber, merged.profile.whatsappNumber),
          whatsappDefaultMessage: asString(
            val.whatsappDefaultMessage,
            merged.profile.whatsappDefaultMessage
          ),
          showFloatingWhatsapp:
            typeof val.showFloatingWhatsapp === "boolean"
              ? val.showFloatingWhatsapp
              : merged.profile.showFloatingWhatsapp,
          showFloatingSupport:
            typeof val.showFloatingSupport === "boolean"
              ? val.showFloatingSupport
              : merged.profile.showFloatingSupport,
          supportDrawerTitle: asString(
            val.supportDrawerTitle,
            merged.profile.supportDrawerTitle
          ),
          supportDrawerSubtitle: asString(
            val.supportDrawerSubtitle,
            merged.profile.supportDrawerSubtitle
          ),
          location: asString(val.location, merged.profile.location),
          workingHours: asString(val.workingHours, merged.profile.workingHours),
          copyrightText: asString(val.copyrightText, merged.profile.copyrightText),
          social: sanitizeSocialRecord(val.social ?? merged.profile.social),
        };
        break;
      case "seo_legal":
        merged.seo_legal = {
          siteTitle: asString(val.siteTitle, merged.seo_legal.siteTitle),
          metaDescription: asString(val.metaDescription, merged.seo_legal.metaDescription),
          keywords: asString(val.keywords, merged.seo_legal.keywords),
          canonicalBase: asString(val.canonicalBase, merged.seo_legal.canonicalBase),
          ogImage: asString(val.ogImage, merged.seo_legal.ogImage),
          googleSiteVerification: asString(
            val.googleSiteVerification,
            merged.seo_legal.googleSiteVerification
          ),
          supportFaqs: Array.isArray(val.supportFaqs)
            ? val.supportFaqs
                .filter(
                  (f): f is Record<string, unknown> =>
                    Boolean(f && typeof f === "object")
                )
                .map((f, idx) => ({
                  id: asString(f.id, `sup-${idx + 1}`),
                  question: asString(f.question, ""),
                  answer: asString(f.answer, ""),
                }))
            : merged.seo_legal.supportFaqs,
          privacyLastUpdated: asString(
            val.privacyLastUpdated,
            merged.seo_legal.privacyLastUpdated
          ),
          privacyContent: asString(val.privacyContent, merged.seo_legal.privacyContent),
          termsLastUpdated: asString(
            val.termsLastUpdated,
            merged.seo_legal.termsLastUpdated
          ),
          termsContent: asString(val.termsContent, merged.seo_legal.termsContent),
        };
        break;
      default:
        break;
    }
  }

  return merged;
}

/**
 * Public ISR/SSR data loader.
 * ZERO fake websites, ZERO fake APKs, ZERO fake ratings, and NEVER queries apk_sources.
 */
export async function getPublicSiteData(): Promise<PublicSitePayload> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      settings: cloneDefaultSettings(),
      projects: [],
      apks: [],
      reviews: [],
    };
  }

  try {
    const [settingsRes, projectsRes, apksRes, reviewsRes] = await Promise.all([
      supabase.from("site_settings").select("key, value"),
      supabase
        .from("projects")
        .select(
          "id, title, slug, category, year, summary, highlights, tech_stack, thumbnail_url, gallery_urls, live_url, featured, published, sort_order, created_at, updated_at"
        )
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("apks")
        .select(
          "id, name, slug, tagline, description, category, version, size_formatted, download_count, icon_url, screenshots, features, changelog, min_android, age_rating, developer, is_featured, published, sort_order, created_at, updated_at"
        )
        .eq("published", true)
        .order("is_featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("reviews")
        .select("id, apk_slug, apk_name, user_name, rating, comment, status, created_at")
        .eq("status", "Approved")
        .order("created_at", { ascending: false }),
    ]);

    const settings = settingsRes.error
      ? cloneDefaultSettings()
      : mergeSettingsRows(settingsRes.data);

    const projects: Project[] = projectsRes.error
      ? []
      : (projectsRes.data || []).map((p) => ({
          ...p,
          title: asString(p.title),
          slug: asString(p.slug),
          category: asString(p.category, "Web Platform"),
          year: asString(p.year, "2026"),
          summary: asString(p.summary),
          thumbnail_url: asString(p.thumbnail_url),
          live_url: asString(p.live_url),
          highlights: toStringList(p.highlights, []),
          tech_stack: toStringList(p.tech_stack, []),
          gallery_urls: toStringList(p.gallery_urls, []),
        }));

    const reviews: Review[] = reviewsRes.error
      ? []
      : (reviewsRes.data || []).map((r) => ({
          ...r,
          id: asString(r.id),
          apk_slug: asString(r.apk_slug),
          apk_name: asString(r.apk_name),
          user_name: asString(r.user_name, "Verified User"),
          comment: asString(r.comment),
          rating: Number(r.rating) || 5,
        }));

    const rawApks = apksRes.error ? [] : apksRes.data || [];
    const apks: ApkItem[] = rawApks.map((a) => {
      const appReviews = reviews.filter((r) => r.apk_slug === a.slug);
      const rating =
        appReviews.length > 0
          ? Number(
              (
                appReviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) /
                appReviews.length
              ).toFixed(1)
            )
          : null;
      return {
        ...a,
        name: asString(a.name),
        slug: asString(a.slug),
        tagline: asString(a.tagline),
        description: asString(a.description),
        category: asString(a.category, "Utilities"),
        version: asString(a.version, "1.0.0"),
        size_formatted: asString(a.size_formatted, "15 MB"),
        icon_url: asString(a.icon_url),
        min_android: asString(a.min_android, "7.0 and up"),
        age_rating: asString(a.age_rating, "Rated for 3+"),
        developer: asString(a.developer, "AnshuCore"),
        screenshots: toStringList(a.screenshots, []),
        features: toStringList(a.features, []),
        changelog: Array.isArray(a.changelog)
          ? a.changelog
              .filter(
                (c): c is Record<string, unknown> =>
                  Boolean(c && typeof c === "object")
              )
              .map((c) => ({
                version: asString(c.version),
                date: asString(c.date),
                notes: asString(c.notes),
              }))
          : [],
        rating,
        review_count: appReviews.length,
      };
    });

    return {
      settings,
      projects,
      apks,
      reviews,
    };
  } catch {
    return {
      settings: cloneDefaultSettings(),
      projects: [],
      apks: [],
      reviews: [],
    };
  }
}

export async function getPublicSettingsOnly(): Promise<SiteSettingsBundle> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return cloneDefaultSettings();
  }
  try {
    const { data, error } = await supabase.from("site_settings").select("key, value");
    if (error) return cloneDefaultSettings();
    return mergeSettingsRows(data);
  } catch {
    return cloneDefaultSettings();
  }
}
