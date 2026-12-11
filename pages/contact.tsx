import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/router";
import type { GetStaticProps } from "next";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import Layout from "@/components/Layout";
import { getPublicSiteData } from "@/lib/publicData";
import type { PublicSitePayload } from "@/lib/types";

interface ContactPageProps {
  data: PublicSitePayload;
}

export default function ContactPage({ data }: ContactPageProps) {
  const router = useRouter();
  const { settings } = data;
  const { navigation, profile, quote_builder, seo_legal } = settings;

  const serviceOptions = quote_builder.serviceChips || [];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState(serviceOptions[0] || "Custom Project");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const qs = router.query.service;
    if (typeof qs === "string" && qs.trim()) {
      setService(qs.trim());
      setSubject(`Project Inquiry: ${qs.trim()}`);
    }
  }, [router.query.service]);

  const waDigits = (profile.whatsappNumber || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hi ${profile.founderName}, I'd like to discuss ${service || "a project"}.`
      )}`
    : "";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg("Please fill out your name, email address, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "contact",
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service: service.trim(),
          subject: subject.trim() || `Enquiry from ${name.trim()}`,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Unable to send inquiry.");
      } else {
        setSuccessMsg(
          json.message || "Inquiry received! I will respond shortly."
        );
        setName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Network error submitting inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout
      seo={seo_legal}
      profile={profile}
      navigation={navigation}
      seoOverrides={{
        title: "Contact & Enquiries",
        description: `Connect directly with ${profile.founderName} (${profile.brandName}) for websites, custom web platforms, or Android apps.`,
        path: "/contact",
      }}
    >
      <section className="py-14 sm:py-18">
        <div className="site-container max-w-4xl">
          <span className="inline-flex rounded-full bg-royal-soft px-3 py-1 text-xs font-bold text-royal">
            Direct Studio Desk
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">
            Start a Conversation
          </h1>
          <p className="mt-3 text-base sm:text-lg text-ink">
            Share your requirements, request an estimate, or connect for technical support.
          </p>
        </div>
      </section>

      <section className="pb-18">
        <div className="site-container grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="ac-glass p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-navy">
                Direct Channels
              </h2>

              <div className="space-y-3 text-sm">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-start gap-3.5 rounded-2xl border border-hairline bg-porcelain p-3.5 hover:border-royal transition"
                  >
                    <Mail className="h-5 w-5 shrink-0 mt-0.5 text-royal" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-steel">Email</p>
                      <p className="font-semibold text-navy break-all">{profile.email}</p>
                    </div>
                  </a>
                )}

                {profile.phone && (
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    className="flex items-start gap-3.5 rounded-2xl border border-hairline bg-porcelain p-3.5 hover:border-emeraldTag transition"
                  >
                    <Phone className="h-5 w-5 shrink-0 mt-0.5 text-emeraldTag" />
                    <div>
                      <p className="text-xs font-semibold text-steel">Phone</p>
                      <p className="font-semibold text-navy">{profile.phone}</p>
                    </div>
                  </a>
                )}

                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3.5 rounded-2xl border border-emeraldTag/25 bg-emeraldTag-soft/60 p-3.5 hover:bg-emeraldTag-soft transition"
                  >
                    <MessageCircle className="h-5 w-5 shrink-0 mt-0.5 text-emeraldTag" />
                    <div>
                      <p className="text-xs font-semibold text-emeraldTag">WhatsApp Direct</p>
                      <p className="font-semibold text-navy">Chat with {profile.founderName}</p>
                    </div>
                  </a>
                )}
              </div>
            </div>

            <div className="ac-glass p-6 space-y-3 text-sm">
              {profile.location && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-navy" />
                  <div>
                    <p className="text-xs font-semibold text-steel">Studio Location</p>
                    <p className="font-medium text-navy">{profile.location}</p>
                  </div>
                </div>
              )}
              {profile.workingHours && (
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 shrink-0 mt-0.5 text-navy" />
                  <div>
                    <p className="text-xs font-semibold text-steel">Working Hours</p>
                    <p className="font-medium text-navy">{profile.workingHours}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="ac-glass p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-bold text-navy">
                Send Project Enquiry
              </h2>

              {successMsg && (
                <div className="flex items-start gap-2.5 rounded-xl border border-emeraldTag/25 bg-emeraldTag-soft p-3.5 text-sm font-medium text-emeraldTag">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2.5 rounded-xl border border-crimsonTag/25 bg-crimsonTag-soft p-3.5 text-sm font-medium text-crimsonTag">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="ac-input text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="ac-input text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional phone"
                    className="ac-input text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Service Category
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="ac-input text-sm"
                  >
                    {Array.from(new Set([...serviceOptions, service, "Other"])).map(
                      (opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief headline for your inquiry"
                  className="ac-input text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Project Details *
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share goals, target launch date, or features needed..."
                  className="ac-input text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="ac-btn-primary w-full sm:w-auto justify-center disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Enquiry"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps<ContactPageProps> = async () => {
  const data = await getPublicSiteData();
  return {
    props: { data },
    revalidate: 300,
  };
};
