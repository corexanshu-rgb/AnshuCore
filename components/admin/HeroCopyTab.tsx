import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import WebpImageUploader from "@/components/admin/WebpImageUploader";
import type { NotifyFn } from "@/components/admin/adminTypes";
import type { HeroSettings } from "@/lib/types";

interface HeroCopyTabProps {
  initialValue: HeroSettings;
  onSaved: (next: HeroSettings) => void;
  notify: NotifyFn;
}

export default function HeroCopyTab({
  initialValue,
  onSaved,
  notify,
}: HeroCopyTabProps) {
  const [form, setForm] = useState<HeroSettings>(initialValue);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "hero", value: form }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving Hero & copy.");
      } else {
        onSaved(form);
        notify("success", "Hero, headings & CTA button labels saved.");
      }
    } catch {
      notify("error", "Network error saving Hero copy.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Hero Stage &amp; Homepage Copy
          </h2>
          <p className="text-xs sm:text-sm text-ink">
            Edit every hero badge, H1 highlight, CTA link, 3D slab label, and homepage card button text.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="ac-btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Hero & Copy"}
        </button>
      </div>

      <div className="ac-glass p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Availability Badge Text
            </label>
            <input
              type="text"
              value={form.availabilityText}
              onChange={(e) => setForm({ ...form, availabilityText: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={form.showAvailabilityDot}
                onChange={(e) =>
                  setForm({ ...form, showAvailabilityDot: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
              Show animated emerald live indicator dot
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Hero Headline (H1)
            </label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Highlighted Phrase (Royal Blue emphasis)
            </label>
            <input
              type="text"
              value={form.highlightText}
              onChange={(e) => setForm({ ...form, highlightText: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">
            Hero Subheadline
          </label>
          <textarea
            rows={2}
            value={form.subheadline}
            onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
            className="ac-input text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Primary CTA Label
            </label>
            <input
              type="text"
              value={form.primaryCtaLabel}
              onChange={(e) => setForm({ ...form, primaryCtaLabel: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Primary CTA Href
            </label>
            <input
              type="text"
              value={form.primaryCtaHref}
              onChange={(e) => setForm({ ...form, primaryCtaHref: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Secondary CTA Label
            </label>
            <input
              type="text"
              value={form.secondaryCtaLabel}
              onChange={(e) => setForm({ ...form, secondaryCtaLabel: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Secondary CTA Href (use WHATSAPP_DIRECT for WhatsApp)
            </label>
            <input
              type="text"
              value={form.secondaryCtaHref}
              onChange={(e) => setForm({ ...form, secondaryCtaHref: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Hero Trust Line
            </label>
            <input
              type="text"
              value={form.trustLine}
              onChange={(e) => setForm({ ...form, trustLine: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              3D Slab Mode 1 Label
            </label>
            <input
              type="text"
              value={form.threeModeOneLabel}
              onChange={(e) => setForm({ ...form, threeModeOneLabel: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Showcase Tag 2 Label (Internal)
            </label>
            <input
              type="text"
              value={form.threeModeTwoLabel}
              onChange={(e) => setForm({ ...form, threeModeTwoLabel: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
        </div>

        {/* HERO LIVE PREVIEW (DESKTOP + MOBILE FRAMES) */}
        <div className="border-t border-hairline pt-5 space-y-4">
          <div>
            <h3 className="font-display text-base font-extrabold text-navy">
              Hero Live Preview (Desktop + Mobile Frames)
            </h3>
            <p className="text-xs text-ink">
              Stream a real scaled website URL inside the tilted Desktop &amp; Phone frames or display a compressed WebP showcase image.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Desktop Live Preview URL
              </label>
              <input
                type="text"
                value={form.desktopPreviewUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, desktopPreviewUrl: e.target.value })
                }
                placeholder="https://example.com (leave empty for Studio Showcase card)"
                className="ac-input text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Mobile Live Preview URL (optional)
              </label>
              <input
                type="text"
                value={form.mobilePreviewUrl || ""}
                onChange={(e) =>
                  setForm({ ...form, mobilePreviewUrl: e.target.value })
                }
                placeholder="Falls back to Desktop Live Preview URL if empty"
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-start">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Preview Mode
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, previewMode: "live" })}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    (form.previewMode || "live") === "live"
                      ? "border-royal bg-royal-soft text-royal ring-2 ring-royal/30"
                      : "border-hairline bg-porcelain text-navy"
                  }`}
                >
                  Live Website URL
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, previewMode: "image" })}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    form.previewMode === "image"
                      ? "border-royal bg-royal-soft text-royal ring-2 ring-royal/30"
                      : "border-hairline bg-porcelain text-navy"
                  }`}
                >
                  Static Screenshot Image
                </button>
              </div>
            </div>

            <div>
              <WebpImageUploader
                label="Fallback / Static Screenshot"
                value={form.previewFallbackImage || ""}
                folder="websites"
                onChange={(url) =>
                  setForm({ ...form, previewFallbackImage: url })
                }
                notify={notify}
                helperText="Shown when Preview Mode is Static Image or while iframe loads."
              />
            </div>
          </div>
        </div>

        {/* Section Eyebrows, Titles & Subtitles */}
        <div className="border-t border-hairline pt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Websites Eyebrow
            </label>
            <input
              type="text"
              value={form.websitesEyebrow}
              onChange={(e) => setForm({ ...form, websitesEyebrow: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Websites Title
            </label>
            <input
              type="text"
              value={form.websitesTitle}
              onChange={(e) => setForm({ ...form, websitesTitle: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Websites Subtitle
            </label>
            <input
              type="text"
              value={form.websitesSubtitle}
              onChange={(e) => setForm({ ...form, websitesSubtitle: e.target.value })}
              className="ac-input text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              APKs Eyebrow
            </label>
            <input
              type="text"
              value={form.apksEyebrow}
              onChange={(e) => setForm({ ...form, apksEyebrow: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              APKs Title
            </label>
            <input
              type="text"
              value={form.apksTitle}
              onChange={(e) => setForm({ ...form, apksTitle: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              APKs Subtitle
            </label>
            <input
              type="text"
              value={form.apksSubtitle}
              onChange={(e) => setForm({ ...form, apksSubtitle: e.target.value })}
              className="ac-input text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Services Eyebrow
            </label>
            <input
              type="text"
              value={form.servicesEyebrow}
              onChange={(e) => setForm({ ...form, servicesEyebrow: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Services Title
            </label>
            <input
              type="text"
              value={form.servicesTitle}
              onChange={(e) => setForm({ ...form, servicesTitle: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Services Subtitle
            </label>
            <input
              type="text"
              value={form.servicesSubtitle}
              onChange={(e) => setForm({ ...form, servicesSubtitle: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
        </div>

        <div className="border-t border-hairline pt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Visit Live Button Label
            </label>
            <input
              type="text"
              value={form.visitLiveLabel}
              onChange={(e) => setForm({ ...form, visitLiveLabel: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Build Similar Button Label
            </label>
            <input
              type="text"
              value={form.buildSimilarLabel}
              onChange={(e) => setForm({ ...form, buildSimilarLabel: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Download APK Button Label
            </label>
            <input
              type="text"
              value={form.downloadApkLabel}
              onChange={(e) => setForm({ ...form, downloadApkLabel: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Details Button Label
            </label>
            <input
              type="text"
              value={form.detailsLabel}
              onChange={(e) => setForm({ ...form, detailsLabel: e.target.value })}
              className="ac-input text-xs"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
