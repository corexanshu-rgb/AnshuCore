import { useState } from "react";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Headphones,
  LifeBuoy,
  MessageCircle,
} from "lucide-react";
import Layout from "@/components/Layout";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface SupportPageProps {
  data: PublicSitePayload;
}

export default function SupportPage({ data }: SupportPageProps) {
  const { settings } = data;
  const { navigation, profile, seo_legal } = settings;

  const faqs = seo_legal.supportFaqs || [];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const waDigits = (profile.whatsappNumber || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        profile.whatsappDefaultMessage || "Hi Anshu, I need support."
      )}`
    : "";

  const faqJsonLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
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
        title: "Support & FAQs",
        description:
          "Frequently asked questions, Android APK install help, and direct Quick Support desk for AnshuCore.",
        path: "/support",
        extraJsonLd: faqJsonLd,
      }}
    >
      <section className="py-14 sm:py-18">
        <div className="site-container max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag">
            <LifeBuoy className="h-3.5 w-3.5" />
            Help Center
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Support Center &amp; FAQs
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink">
            Direct help for Android builds, project timelines, and technical maintenance.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("ac:open-support"))}
              className="ac-btn-primary"
            >
              <Headphones className="h-4 w-4" />
              Open Quick Support Drawer
            </button>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="ac-btn-secondary"
              >
                <MessageCircle className="h-4 w-4 text-emeraldTag" />
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="pb-18">
        <div className="site-container max-w-4xl space-y-4">
          {faqs.length > 0 ? (
            faqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={faq.id || idx} className="ac-glass overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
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
            })
          ) : (
            <div className="ac-glass p-8 text-center">
              <p className="text-sm text-ink">
                Use the Quick Support button or Contact page to reach {profile.founderName} directly.
              </p>
            </div>
          )}

          <div className="mt-10 ac-glass p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-navy">
                Have a custom project scope?
              </h2>
              <p className="mt-1 text-sm text-ink">
                Send detailed specifications via the Contact page.
              </p>
            </div>
            <Link href="/contact" className="ac-btn-secondary shrink-0">
              Open Contact Page
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<SupportPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
