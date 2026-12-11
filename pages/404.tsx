import Link from "next/link";
import type { GetStaticProps } from "next";
import { ArrowLeft, Globe, Smartphone } from "lucide-react";
import Layout from "@/components/Layout";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface NotFoundProps {
  data: PublicSitePayload;
}

export default function NotFoundPage({ data }: NotFoundProps) {
  const { settings } = data;
  const { navigation, profile, seo_legal } = settings;

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: "404 — Page Not Found",
        noindex: true,
        path: "/404",
      }}
    >
      <section className="py-20 sm:py-28">
        <div className="site-container max-w-2xl text-center">
          <div className="ac-glass p-8 sm:p-12 space-y-5">
            <span className="inline-flex rounded-full bg-crimsonTag-soft px-3.5 py-1 text-xs font-bold text-crimsonTag">
              404 Notice
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-navy">
              Page Not Found
            </h1>
            <p className="text-sm sm:text-base text-ink">
              The route you visited could not be located on {profile.brandName}.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <Link href="/" className="ac-btn-primary">
                <ArrowLeft className="h-4 w-4" />
                Back Home
              </Link>
              <Link href="/projects" className="ac-btn-secondary">
                <Globe className="h-4 w-4" />
                Websites
              </Link>
              <Link href="/apps" className="ac-btn-secondary">
                <Smartphone className="h-4 w-4" />
                APK Vault
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<NotFoundProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
