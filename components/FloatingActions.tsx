import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Send,
  X,
} from "lucide-react";
import type { ProfileSettings } from "@/lib/types";

interface FloatingActionsProps {
  profile: ProfileSettings;
}

export default function FloatingActions({ profile }: FloatingActionsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const waDigits = (profile.whatsappNumber || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        profile.whatsappDefaultMessage || "Hi Anshu, I'd like to connect."
      )}`
    : "";

  useEffect(() => {
    const onOpen = () => {
      setDrawerOpen(true);
      setSuccessMsg(null);
      setErrorMsg(null);
    };
    window.addEventListener("ac:open-support", onOpen);
    return () => window.removeEventListener("ac:open-support", onOpen);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg("Please fill in your name, email address, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "support",
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: "Quick Support Drawer Request",
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Could not submit support message.");
      } else {
        setSuccessMsg(json.message || "Support request received!");
        setName("");
        setEmail("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setErrorMsg("Network error submitting support request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!profile.showFloatingWhatsapp && !profile.showFloatingSupport) {
    return null;
  }

  const WaSvg = (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-6 w-6"
    >
      <path
        d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM17.9 16.05C17.65 16.75 16.47 17.39 15.9 17.47C15.38 17.55 14.72 17.58 13.99 17.35C13.55 17.21 12.98 17.02 12.25 16.71C9.2 15.39 7.21 12.32 7.05 12.11C6.9 11.91 5.81 10.46 5.81 8.97C5.81 7.47 6.59 6.74 6.87 6.44C7.15 6.13 7.48 6.06 7.68 6.06C7.88 6.06 8.08 6.06 8.26 6.07C8.45 6.08 8.7 6 8.95 6.6C9.2 7.21 9.81 8.71 9.89 8.86C9.97 9.01 10.02 9.19 9.92 9.4C9.81 9.6 9.76 9.73 9.61 9.91C9.46 10.09 9.29 10.31 9.15 10.44C9 10.59 8.84 10.75 9.02 11.05C9.2 11.36 9.81 12.36 10.72 13.17C11.9 14.22 12.89 14.55 13.19 14.7C13.5 14.85 13.68 14.83 13.86 14.62C14.04 14.42 14.63 13.73 14.83 13.42C15.04 13.12 15.24 13.17 15.52 13.27C15.81 13.37 17.33 14.13 17.64 14.28C17.95 14.43 18.15 14.51 18.23 14.64C18.31 14.77 18.31 15.36 17.9 16.05Z"
        fill="#FAF8F4"
      />
    </svg>
  );

  return (
    <>
      <div className="fixed right-4 sm:right-6 bottom-24 md:bottom-7 z-40 flex flex-col items-end gap-3">
        {/* TOP: Glowing Circle WhatsApp Button (or Contact fallback when number unset) */}
        {profile.showFloatingWhatsapp &&
          (waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="group relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] text-paper shadow-ceramicLg transition-transform duration-200 hover:scale-105 ac-wa-ring"
            >
              <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full border border-hairline bg-ceramic px-3 py-1 text-xs font-semibold text-navy opacity-0 shadow-ceramic transition-opacity group-hover:opacity-100">
                Chat on WhatsApp
              </span>
              {WaSvg}
            </a>
          ) : (
            <Link
              href="/contact"
              aria-label="Connect With Studio"
              className="group relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] text-paper shadow-ceramicLg transition-transform duration-200 hover:scale-105 ac-wa-ring"
            >
              <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full border border-hairline bg-ceramic px-3 py-1 text-xs font-semibold text-navy opacity-0 shadow-ceramic transition-opacity group-hover:opacity-100">
                Chat on WhatsApp
              </span>
              {WaSvg}
            </Link>
          ))}

        {/* DIRECTLY BELOW: Circular Quick Support Button */}
        {profile.showFloatingSupport && (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(true);
              setSuccessMsg(null);
              setErrorMsg(null);
            }}
            aria-label="Quick Support"
            aria-expanded={drawerOpen}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-royal text-paper shadow-ceramicLg transition-all duration-200 hover:bg-royal-hover hover:scale-105"
          >
            <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full border border-hairline bg-ceramic px-3 py-1 text-xs font-semibold text-navy opacity-0 shadow-ceramic transition-opacity group-hover:opacity-100">
              Quick Support
            </span>
            <Headphones className="h-5 w-5 text-paper" />
          </button>
        )}
      </div>

      {/* Liquid-Glass Quick Support Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-end p-0 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-navy/20 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="quick-support-title"
              className="ac-glass relative z-10 w-full sm:max-w-md rounded-b-none sm:rounded-[28px] bg-ceramic/95 p-6 shadow-ceramicLg max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-0.5 text-[11px] font-bold text-royal">
                    <Headphones className="h-3.5 w-3.5" />
                    Direct Studio Desk
                  </span>
                  <h2
                    id="quick-support-title"
                    className="mt-2 font-display text-xl font-bold text-navy"
                  >
                    {profile.supportDrawerTitle || "Quick Support"}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink">
                    {profile.supportDrawerSubtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close Quick Support Drawer"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-porcelain text-navy"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                {successMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emeraldTag/25 bg-emeraldTag-soft p-3 text-xs font-medium text-emeraldTag">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-crimsonTag/25 bg-crimsonTag-soft p-3 text-xs font-medium text-crimsonTag">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter name"
                    className="ac-input text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-navy">
                      Phone (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91..."
                      className="ac-input text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    How can I help? *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your APK question, website requirement, or issue..."
                    className="ac-input text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ac-btn-primary w-full justify-center text-sm disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Sending..." : "Send Support Request"}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between border-t border-hairline pt-4 text-xs">
                <Link
                  href="/support"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center gap-1 font-semibold text-royal hover:underline"
                >
                  Browse FAQs
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emeraldTag hover:underline"
                  >
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
