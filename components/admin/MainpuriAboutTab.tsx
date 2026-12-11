import { useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { NotifyFn } from "@/components/admin/adminTypes";
import type { AboutSettings, MainpuriSeoSettings } from "@/lib/types";

interface MainpuriAboutTabProps {
  initialMainpuri: MainpuriSeoSettings;
  initialAbout: AboutSettings;
  onMainpuriSaved: (next: MainpuriSeoSettings) => void;
  onAboutSaved: (next: AboutSettings) => void;
  notify: NotifyFn;
}

export default function MainpuriAboutTab({
  initialMainpuri,
  initialAbout,
  onMainpuriSaved,
  onAboutSaved,
  notify,
}: MainpuriAboutTabProps) {
  const [mp, setMp] = useState<MainpuriSeoSettings>(initialMainpuri);
  const [about, setAbout] = useState<AboutSettings>(initialAbout);
  const [savingMp, setSavingMp] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);

  const saveMainpuri = async (e: FormEvent) => {
    e.preventDefault();
    setSavingMp(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "mainpuri_seo", value: mp }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving Mainpuri SEO settings.");
      } else {
        onMainpuriSaved(mp);
        notify("success", "Mainpuri SEO page & homepage section saved.");
      }
    } catch {
      notify("error", "Network error saving Mainpuri SEO.");
    } finally {
      setSavingMp(false);
    }
  };

  const saveAbout = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAbout(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "about", value: about }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving About page.");
      } else {
        onAboutSaved(about);
        notify("success", "About page settings saved.");
      }
    } catch {
      notify("error", "Network error saving About page.");
    } finally {
      setSavingAbout(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: MAINPURI & UP LOCAL SEO */}
      <form onSubmit={saveMainpuri} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              Mainpuri &amp; UP Regional SEO Page
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Drives the homepage Mainpuri block and `/website-developer-in-mainpuri` route + FAQPage schema.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingMp}
            className="ac-btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingMp ? "Saving..." : "Save Mainpuri SEO"}
          </button>
        </div>

        <div className="ac-glass p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Eyebrow</label>
              <input
                type="text"
                value={mp.eyebrow}
                onChange={(e) => setMp({ ...mp, eyebrow: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Homepage Card Title
              </label>
              <input
                type="text"
                value={mp.homeTitle}
                onChange={(e) => setMp({ ...mp, homeTitle: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Homepage Description
              </label>
              <textarea
                rows={2}
                value={mp.homeDescription}
                onChange={(e) => setMp({ ...mp, homeDescription: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Homepage CTA Button Label
              </label>
              <input
                type="text"
                value={mp.homeCtaLabel}
                onChange={(e) => setMp({ ...mp, homeCtaLabel: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-hairline pt-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Dedicated Page Headline (H1)
              </label>
              <input
                type="text"
                value={mp.headline}
                onChange={(e) => setMp({ ...mp, headline: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Areas Section Heading
              </label>
              <input
                type="text"
                value={mp.areasTitle}
                onChange={(e) => setMp({ ...mp, areasTitle: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Dedicated Page Subheadline
            </label>
            <textarea
              rows={2}
              value={mp.subheadline}
              onChange={(e) => setMp({ ...mp, subheadline: e.target.value })}
              className="ac-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Trust Badges (one per line)
              </label>
              <textarea
                rows={3}
                value={(mp.trustBadges || []).join("\n")}
                onChange={(e) =>
                  setMp({
                    ...mp,
                    trustBadges: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Mainpuri Areas Served (one per line)
              </label>
              <textarea
                rows={3}
                value={(mp.areas || []).join("\n")}
                onChange={(e) =>
                  setMp({
                    ...mp,
                    areas: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="ac-input text-xs"
              />
            </div>
          </div>

          {/* 3 Local Reasons */}
          <div className="space-y-3 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-navy">Local Value Propositions</p>
              <button
                type="button"
                onClick={() =>
                  setMp({
                    ...mp,
                    reasons: [
                      ...(mp.reasons || []),
                      { id: `r-${Date.now()}`, title: "Local Benefit", description: "" },
                    ],
                  })
                }
                className="text-xs font-bold text-royal hover:underline"
              >
                + Add Reason
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {(mp.reasons || []).map((r, idx) => (
                <div
                  key={r.id || idx}
                  className="rounded-2xl border border-hairline bg-porcelain p-3.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={r.title}
                      onChange={(e) =>
                        setMp({
                          ...mp,
                          reasons: mp.reasons.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          ),
                        })
                      }
                      className="ac-input py-1 text-xs font-bold flex-1 min-h-[34px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setMp({
                          ...mp,
                          reasons: mp.reasons.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-crimsonTag"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={r.description}
                    onChange={(e) =>
                      setMp({
                        ...mp,
                        reasons: mp.reasons.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        ),
                      })
                    }
                    className="ac-input text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Hinglish / Local FAQs */}
          <div className="space-y-3 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-navy">
                Local Hinglish / English FAQs (`FAQPage` Schema)
              </p>
              <button
                type="button"
                onClick={() =>
                  setMp({
                    ...mp,
                    faqs: [
                      ...(mp.faqs || []),
                      { id: `mp-faq-${Date.now()}`, question: "", answer: "" },
                    ],
                  })
                }
                className="ac-btn-secondary py-1 px-3 text-xs min-h-[36px]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Local FAQ
              </button>
            </div>
            {(mp.faqs || []).map((faq, idx) => (
              <div
                key={faq.id || idx}
                className="rounded-2xl border border-hairline bg-porcelain p-3.5 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) =>
                      setMp({
                        ...mp,
                        faqs: mp.faqs.map((item, i) =>
                          i === idx ? { ...item, question: e.target.value } : item
                        ),
                      })
                    }
                    placeholder="Question"
                    className="ac-input text-xs font-semibold flex-1 min-h-[36px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setMp({ ...mp, faqs: mp.faqs.filter((_, i) => i !== idx) })
                    }
                    className="text-crimsonTag"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) =>
                    setMp({
                      ...mp,
                      faqs: mp.faqs.map((item, i) =>
                        i === idx ? { ...item, answer: e.target.value } : item
                      ),
                    })
                  }
                  placeholder="Answer"
                  className="ac-input text-xs"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-hairline pt-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Mainpuri Page Meta Title
              </label>
              <input
                type="text"
                value={mp.metaTitle}
                onChange={(e) => setMp({ ...mp, metaTitle: e.target.value })}
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Mainpuri Page Meta Description
              </label>
              <input
                type="text"
                value={mp.metaDescription}
                onChange={(e) => setMp({ ...mp, metaDescription: e.target.value })}
                className="ac-input text-xs"
              />
            </div>
          </div>
        </div>
      </form>

      {/* SECTION 2: ABOUT PAGE */}
      <form onSubmit={saveAbout} className="space-y-4 border-t border-hairline pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              About Page (`/about`)
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Edit studio background, vision, core focus bullets, and process steps.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingAbout}
            className="ac-btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingAbout ? "Saving..." : "Save About Page"}
          </button>
        </div>

        <div className="ac-glass p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Eyebrow</label>
              <input
                type="text"
                value={about.eyebrow}
                onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Headline</label>
              <input
                type="text"
                value={about.headline}
                onChange={(e) => setAbout({ ...about, headline: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Subheadline</label>
            <textarea
              rows={2}
              value={about.subheadline}
              onChange={(e) => setAbout({ ...about, subheadline: e.target.value })}
              className="ac-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Bio</label>
              <textarea
                rows={4}
                value={about.bio}
                onChange={(e) => setAbout({ ...about, bio: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Vision</label>
              <textarea
                rows={4}
                value={about.vision}
                onChange={(e) => setAbout({ ...about, vision: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                What I Do Bullets (one per line)
              </label>
              <textarea
                rows={4}
                value={(about.whatIDo || []).join("\n")}
                onChange={(e) =>
                  setAbout({
                    ...about,
                    whatIDo: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Why Choose Note
              </label>
              <textarea
                rows={4}
                value={about.whyChoose}
                onChange={(e) => setAbout({ ...about, whyChoose: e.target.value })}
                className="ac-input text-xs"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-hairline pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-navy">Numbered Process Steps</p>
              <button
                type="button"
                onClick={() =>
                  setAbout({
                    ...about,
                    processSteps: [
                      ...about.processSteps,
                      {
                        number: String(about.processSteps.length + 1).padStart(2, "0"),
                        title: "Next Phase",
                        description: "",
                      },
                    ],
                  })
                }
                className="ac-btn-secondary py-1 px-3 text-xs min-h-[36px]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Step
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {about.processSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-hairline bg-porcelain p-3.5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={step.number}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          processSteps: about.processSteps.map((s, i) =>
                            i === idx ? { ...s, number: e.target.value } : s
                          ),
                        })
                      }
                      className="ac-input py-1 px-2 text-xs font-bold w-14 min-h-[34px]"
                    />
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          processSteps: about.processSteps.map((s, i) =>
                            i === idx ? { ...s, title: e.target.value } : s
                          ),
                        })
                      }
                      className="ac-input py-1 px-2 text-xs font-semibold flex-1 min-h-[34px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAbout({
                          ...about,
                          processSteps: about.processSteps.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-crimsonTag"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) =>
                      setAbout({
                        ...about,
                        processSteps: about.processSteps.map((s, i) =>
                          i === idx ? { ...s, description: e.target.value } : s
                        ),
                      })
                    }
                    className="ac-input text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
