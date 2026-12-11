import Link from "next/link";
import type { GetStaticProps } from "next";
import { ArrowRight, ShieldCheck } from "lucide-react";
import Layout from "@/components/Layout";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface PrivacyPageProps {
  data: PublicSitePayload;
}

export default function PrivacyPage({ data }: PrivacyPageProps) {
  const { settings } = data;
  const { navigation, profile, seo_legal } = settings;

  const paragraphs = (seo_legal.privacyContent || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: "Privacy Policy",
        description: `Privacy Policy for ${profile.brandName} website, forms, and Android applications.`,
        path: "/privacy",
      }}
    >
      <section className="py-14 sm:py-16">
        <div className="site-container max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy &amp; Data
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs font-semibold text-steel">
            Last Updated: {seo_legal.privacyLastUpdated || "December 2026"}
          </p>
        </div>
      </section>

      <section className="pb-18">
        <div className="site-container max-w-4xl">
          <div className="ac-glass p-6 sm:p-10 space-y-5">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base leading-relaxed text-ink whitespace-pre-line"
              >
                {para}
              </p>
            ))}

            <div className="mt-8 border-t border-hairline pt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
              <p className="text-steel">
                Questions? Email{" "}
                <a
                  href={`mailto:${profile.email}`}
                  className="font-semibold text-royal hover:underline"
                >
                  {profile.email}
                </a>
              </p>
              <Link
                href="/support"
                className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-royal"
              >
                Support Center
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<PrivacyPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
