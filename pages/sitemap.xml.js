import { getPublicSiteData } from "../lib/publicData";

export default function SiteMap() {
  return null;
}

export async function getServerSideProps({ res }) {
  try {
    const data = await getPublicSiteData();
    const canonicalBase = (
      data?.settings?.seo_legal?.canonicalBase || "https://anshucore.in"
    ).replace(/\/+$/, "");

    const staticRoutes = [
      { path: "/", priority: "1.0", changefreq: "weekly" },
      { path: "/projects", priority: "0.9", changefreq: "weekly" },
      { path: "/apps", priority: "0.9", changefreq: "weekly" },
      { path: "/website-developer-in-mainpuri", priority: "0.9", changefreq: "weekly" },
      { path: "/about", priority: "0.8", changefreq: "monthly" },
      { path: "/contact", priority: "0.8", changefreq: "monthly" },
      { path: "/support", priority: "0.7", changefreq: "monthly" },
      { path: "/privacy", priority: "0.4", changefreq: "yearly" },
      { path: "/terms", priority: "0.4", changefreq: "yearly" },
    ];

    const appRoutes = (data?.apks || []).map((app) => ({
      path: `/apps/${app.slug}`,
      priority: "0.8",
      changefreq: "weekly",
    }));

    const today = new Date().toISOString().split("T")[0];
    const allRoutes = [...staticRoutes, ...appRoutes];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (r) => `  <url>
    <loc>${canonicalBase}${r.path === "/" ? "" : r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

    res.setHeader("Content-Type", "text/xml; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=600"
    );
    res.write(xml);
    res.end();
  } catch (err) {
    console.error("[sitemap.xml] error:", err);
    res.statusCode = 500;
    res.end();
  }

  return { props: {} };
}
