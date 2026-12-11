import Head from "next/head";
import { ProfileSettings, SeoLegalSettings } from "@/lib/types";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface SeoProps {
  seo: SeoLegalSettings;
  profile: ProfileSettings;
  title?: string;
  description?: string;
  keywords?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  noindex?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  extraJsonLd?: Record<string, unknown> | null;
}

export default function Seo({
  seo,
  profile,
  title,
  description,
  keywords,
  path = "/",
  image,
  type = "website",
  noindex = false,
  breadcrumbs,
  extraJsonLd = null,
}: SeoProps) {
  const canonicalBase = (seo.canonicalBase || "https://anshucore.in").replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${canonicalBase}${cleanPath === "/" ? "" : cleanPath}`;

  const resolvedTitle = title ? `${title} | ${profile.brandName}` : seo.siteTitle;
  const resolvedDescription = description || seo.metaDescription;
  const resolvedKeywords = keywords || seo.keywords;

  const rawImage = image || seo.ogImage || "/assets/anshucore-og.png";
  const resolvedImage = rawImage.startsWith("http")
    ? rawImage
    : `${canonicalBase}${rawImage.startsWith("/") ? "" : "/"}${rawImage}`;

  const sameAs = [
    profile.social.instagram,
    profile.social.linkedin,
    profile.social.twitter,
    profile.social.youtube,
    profile.social.telegram,
  ]
    .map((u) => (u || "").trim())
    .filter(Boolean);

  const localBusinessLd = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    name: profile.brandName,
    url: canonicalBase,
    image: `${canonicalBase}/assets/anshucore-og.png`,
    logo: `${canonicalBase}/assets/anshucore-logo.svg`,
    description: resolvedDescription,
    founder: {
      "@type": "Person",
      name: profile.founderName,
      jobTitle: profile.roleTitle,
    },
    email: profile.email,
    ...(profile.phone ? { telephone: profile.phone } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mainpuri",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 27.23,
      longitude: 79.02,
    },
    areaServed: ["Mainpuri", "Uttar Pradesh", "India"],
    sameAs,
  };

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: profile.brandName,
    url: canonicalBase,
    description: resolvedDescription,
  };

  const crumbItems: BreadcrumbItem[] =
    breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs
      : cleanPath === "/"
        ? [{ name: "Home", path: "/" }]
        : [
            { name: "Home", path: "/" },
            { name: title || cleanPath.replace(/\//g, ""), path: cleanPath },
          ];

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbItems.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${canonicalBase}${item.path === "/" ? "" : item.path}`,
    })),
  };

  return (
    <Head>
      <title>{resolvedTitle}</title>
      <meta name="description" content={resolvedDescription} />
      {resolvedKeywords && <meta name="keywords" content={resolvedKeywords} />}
      <meta name="author" content={profile.founderName} />
      <link rel="canonical" href={canonicalUrl} />

      <meta
        name="robots"
        content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}
      />

      {seo.googleSiteVerification && !noindex && (
        <meta name="google-site-verification" content={seo.googleSiteVerification} />
      )}

      {/* Open Graph */}
      <meta property="og:site_name" content={profile.brandName} />
      <meta property="og:title" content={resolvedTitle} />
      <meta property="og:description" content={resolvedDescription} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={resolvedImage} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedTitle} />
      <meta name="twitter:description" content={resolvedDescription} />
      <meta name="twitter:image" content={resolvedImage} />

      {!noindex && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessLd) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
          />
          {extraJsonLd && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(extraJsonLd) }}
            />
          )}
        </>
      )}
    </Head>
  );
}
