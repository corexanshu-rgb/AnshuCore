import Link from "next/link";
import type { GetStaticProps } from "next";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import Layout from "@/components/Layout";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface AboutPageProps {
  data: PublicSitePayload;
}

export default function AboutPage({ data }: AboutPageProps) {
  const { settings } = data;
  const { about, navigation, profile, seo_legal } = settings;

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: `About ${profile.founderName}`,
        description: about.subheadline,
        path: "/about",
      }}
    >
      <section className="py-14 sm:py-20">
        <div className="site-container max-w-4xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-roseTag-soft px-3 py-1 text-xs font-bold text-roseTag">
            <Sparkles className="h-3.5 w-3.5" />
            {about.eyebrow}
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            {about.headline}
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-ink">
            {about.subheadline}
          </p>
        </div>
      </section>

      <section className="pb-16">
        <div className="site-container grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="ac-glass p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-bold text-navy">
                Engineering Background
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink whitespace-pre-line">
                {about.bio}
              </p>
            </div>

            <div className="ac-glass p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-bold text-navy">
                Studio Vision
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ink whitespace-pre-line">
                {about.vision}
              </p>
              {about.whyChoose && (
                <p className="border-t border-hairline pt-4 text-sm font-medium text-navy">
                  {about.whyChoose}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="ac-glass p-6 sm:p-8 h-full flex flex-col justify-between space-y-6">
              <div>
                <span className="inline-flex rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag">
                  Core Capabilities
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold text-navy">
                  What I Build &amp; Deliver
                </h2>

                <ul className="mt-5 space-y-3">
                  {about.whatIDo.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-2xl border border-hairline bg-porcelain p-3.5 text-sm font-medium text-navy"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emeraldTag" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-hairline pt-5">
                <Link href="/contact" className="ac-btn-primary w-full justify-center">
                  Start a Project with {profile.founderName}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {about.processSteps.length > 0 && (
        <section className="pb-18">
          <div className="site-container space-y-8">
            <div className="max-w-2xl">
              <span className="inline-flex rounded-full bg-royal-soft px-3 py-1 text-xs font-bold text-royal">
                Studio Workflow
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy">
                From Discovery to Production Launch
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {about.processSteps.map((step) => (
                <div key={step.number} className="ac-glass p-6 space-y-3">
                  <span className="font-display text-3xl font-extrabold text-royal">
                    {step.number}
                  </span>
                  <h3 className="font-display text-lg font-bold text-navy">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<AboutPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
