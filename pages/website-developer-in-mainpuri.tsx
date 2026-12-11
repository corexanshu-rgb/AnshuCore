import { useState } from "react";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import Layout from "@/components/Layout";
import { StudioLightIcon } from "@/lib/iconRegistry";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface MainpuriPageProps {
  data: PublicSitePayload;
}

export default function WebsiteDeveloperMainpuriPage({ data }: MainpuriPageProps) {
  const { settings } = data;
  const { mainpuri_seo, navigation, profile, seo_legal } = settings;

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const waDigits = (profile.whatsappNumber || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hi ${profile.founderName}, I'm reaching out from Mainpuri regarding a website or software build.`
      )}`
    : "/contact?service=Mainpuri%20Project";

  const faqJsonLd =
    mainpuri_seo.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: mainpuri_seo.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: mainpuri_seo.metaTitle || mainpuri_seo.headline,
        description: mainpuri_seo.metaDescription || mainpuri_seo.subheadline,
        path: "/website-developer-in-mainpuri",
        breadcrumbs: [
          { name: "Home", path: "/" },
          {
            name: "Website Developer in Mainpuri",
            path: "/website-developer-in-mainpuri",
          },
        ],
        extraJsonLd: faqJsonLd,
      }}
    >
      {/* Hero Banner */}
      <section className="py-14 sm:py-20">
        <div className="site-container max-w-5xl">
          <div className="ac-glass p-7 sm:p-11 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-emeraldTag-soft px-3.5 py-1.5 text-xs font-bold text-emeraldTag">
              <MapPin className="h-3.5 w-3.5" />
              <span>{mainpuri_seo.eyebrow}</span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
              {mainpuri_seo.headline}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-ink max-w-3xl">
              {mainpuri_seo.subheadline}
            </p>

            {mainpuri_seo.trustBadges.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {mainpuri_seo.trustBadges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-ceramic px-3.5 py-1.5 text-xs font-semibold text-navy"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-royal" />
                    {badge}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/contact?service=Mainpuri%20Web%20Build"
                className="ac-btn-primary"
              >
                Request Mainpuri Project Quote
                <ArrowRight className="h-4 w-4" />
              </Link>

              {waDigits ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ac-btn-secondary"
                >
                  <MessageCircle className="h-4 w-4 text-emeraldTag" />
                  Chat on WhatsApp
                </a>
              ) : (
                <Link href="/#quote-builder" className="ac-btn-secondary">
                  Open Scope Builder
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Areas Covered + Local Reasons */}
      <section className="py-10 sm:py-14">
        <div className="site-container max-w-5xl space-y-10">
          {mainpuri_seo.areas.length > 0 && (
            <div className="ac-glass p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-bold text-navy">
                {mainpuri_seo.areasTitle}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {mainpuri_seo.areas.map((area) => (
                  <span
                    key={area}
                    className="rounded-xl border border-hairline bg-porcelain px-3.5 py-2 text-xs sm:text-sm font-semibold text-navy"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}

          {mainpuri_seo.reasons.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {mainpuri_seo.reasons.map((reason, idx) => (
                <article key={reason.id || idx} className="ac-glass p-6 space-y-3">
                  <StudioLightIcon
                    name={idx === 0 ? "User" : idx === 1 ? "Zap" : "ShieldCheck"}
                    accent={idx === 0 ? "blue" : idx === 1 ? "pink" : "green"}
                    size="md"
                  />
                  <h3 className="font-display text-lg font-bold text-navy">
                    {reason.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink">
                    {reason.description}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Local Hinglish / English FAQs */}
      {mainpuri_seo.faqs.length > 0 && (
        <section className="py-12 sm:py-18">
          <div className="site-container max-w-4xl space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-navy mb-6">
              Frequently Asked Questions (Mainpuri &amp; UP)
            </h2>

            {mainpuri_seo.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.id || idx} className="ac-glass overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left hover:bg-mist/40 transition-colors"
                  >
                    <span className="font-display text-base sm:text-lg font-bold text-navy">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-royal transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden border-t border-hairline"
                      >
                        <div className="p-5 sm:p-6 text-sm sm:text-base leading-relaxed text-ink">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<MainpuriPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
