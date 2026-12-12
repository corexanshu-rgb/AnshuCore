import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import BrandLogo, { BrandWordmark } from "@/components/BrandLogo";
import type { NavigationSettings, ProfileSettings } from "@/lib/types";

interface FooterProps {
  profile: ProfileSettings;
  navigation: NavigationSettings;
}

export default function Footer({ profile, navigation }: FooterProps) {
  const year = new Date().getFullYear();
  const waDigits = (profile.whatsappNumber || "").replace(/[^\d]/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        profile.whatsappDefaultMessage || "Hi Anshu, I'd like to connect."
      )}`
    : "";

  const activeNavLinks = [...(navigation.links || [])]
    .filter((l) => l.enabled)
    .sort((a, b) => a.order - b.order);

  const socialItems = [
    { label: "Instagram", href: profile.social.instagram },
    { label: "LinkedIn", href: profile.social.linkedin },
    { label: "X / Twitter", href: profile.social.twitter },
    { label: "YouTube", href: profile.social.youtube },
    { label: "Telegram", href: profile.social.telegram },
  ].filter((item) => Boolean(item.href && item.href.trim()));

  const cleanCopyright = (profile.copyrightText || `${profile.brandName}. All rights reserved.`).replace(
    /^©\s*\d{0,4}\s*/i,
    ""
  );

  return (
    <footer className="relative z-10 border-t border-hairline bg-sand/90 text-ink pb-24 md:pb-0">
      <div className="site-container py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Left Column: 05 — STUDIO DETAILS & Founder/Contact */}
          <div className="md:col-span-6 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#42526B]">
              05 — STUDIO DETAILS
            </p>

            <div className="flex items-center gap-2.5">
              <BrandLogo size={34} />
              <BrandWordmark brandName={profile.brandName} className="text-lg" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-bold text-navy">
                {profile.founderName}
                {profile.roleTitle ? ` — ${profile.roleTitle}` : ""}
              </p>
              {profile.footerBio && (
                <p className="max-w-md text-sm leading-relaxed text-ink">
                  {profile.footerBio}
                </p>
              )}
            </div>

            <ul className="space-y-2 pt-1 text-sm">
              {profile.location && (
                <li className="flex items-center gap-2 text-navy font-medium">
                  <MapPin className="h-4 w-4 shrink-0 text-royal" />
                  <span>{profile.location}</span>
                </li>
              )}

              {profile.email && (
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2 text-navy hover:text-royal break-all transition-colors"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-royal" />
                    <span>{profile.email}</span>
                  </a>
                </li>
              )}

              {profile.phone && (
                <li>
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2 text-navy hover:text-royal transition-colors"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-emeraldTag" />
                    <span>{profile.phone}</span>
                  </a>
                </li>
              )}

              {waHref && (
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-navy hover:text-emeraldTag transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-emeraldTag" />
                    <span>WhatsApp Chat</span>
                  </a>
                </li>
              )}

              {profile.workingHours && (
                <li className="flex items-center gap-2 text-[#42526B] text-xs font-medium">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>{profile.workingHours}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Middle Column: Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#42526B]">
              Navigation
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              {activeNavLinks.map((link) => (
                <li key={link.id || link.href}>
                  <Link href={link.href} className="hover:text-royal transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column: Legal & Social */}
          <div className="md:col-span-3 space-y-5">
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#42526B]">
                Legal &amp; Support
              </h2>
              <ul className="space-y-2.5 text-sm font-medium">
                <li>
                  <Link href="/privacy" className="hover:text-royal transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-royal transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/support" className="hover:text-royal transition-colors">
                    Support
                  </Link>
                </li>
              </ul>
            </div>

            {socialItems.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#42526B]">
                  Connect
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  {socialItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-hairline bg-ceramic/90 px-3 py-1 text-xs font-semibold text-navy transition hover:border-royal hover:text-royal"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-hairline pt-6 text-xs font-medium text-[#42526B] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} {cleanCopyright}</p>
          <p>Warm Porcelain Spatial Studio &middot; Next.js &amp; Android</p>
        </div>
      </div>
    </footer>
  );
}
