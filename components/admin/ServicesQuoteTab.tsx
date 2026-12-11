import { useState, type FormEvent } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import { STUDIO_ICON_NAMES } from "@/lib/iconRegistry";
import type { NotifyFn } from "@/components/admin/adminTypes";
import type {
  CeramicAccent,
  QuoteBuilderSettings,
  ServiceCapability,
  ServicesSettings,
  StudioIconName,
} from "@/lib/types";

interface ServicesQuoteTabProps {
  initialServices: ServicesSettings;
  initialQuoteBuilder: QuoteBuilderSettings;
  onServicesSaved: (next: ServicesSettings) => void;
  onQuoteBuilderSaved: (next: QuoteBuilderSettings) => void;
  notify: NotifyFn;
}

export default function ServicesQuoteTab({
  initialServices,
  initialQuoteBuilder,
  onServicesSaved,
  onQuoteBuilderSaved,
  notify,
}: ServicesQuoteTabProps) {
  const [items, setItems] = useState<ServiceCapability[]>(initialServices.items || []);
  const [savingServices, setSavingServices] = useState(false);

  const [qb, setQb] = useState<QuoteBuilderSettings>(initialQuoteBuilder);
  const [newServiceChip, setNewServiceChip] = useState("");
  const [newTimelineChip, setNewTimelineChip] = useState("");
  const [newBudgetChip, setNewBudgetChip] = useState("");
  const [savingQb, setSavingQb] = useState(false);

  const saveServices = async (e: FormEvent) => {
    e.preventDefault();
    setSavingServices(true);
    try {
      const value: ServicesSettings = { items };
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "services", value }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving services.");
      } else {
        onServicesSaved(value);
        notify("success", "What I Build cards saved.");
      }
    } catch {
      notify("error", "Network error saving services.");
    } finally {
      setSavingServices(false);
    }
  };

  const saveQuote = async (e: FormEvent) => {
    e.preventDefault();
    setSavingQb(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "quote_builder", value: qb }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving Quote Builder.");
      } else {
        onQuoteBuilderSaved(qb);
        notify("success", "Quote Builder chips & buttons saved.");
      }
    } catch {
      notify("error", "Network error saving Quote Builder.");
    } finally {
      setSavingQb(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: WHAT I BUILD SERVICE CARDS */}
      <form onSubmit={saveServices} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              &ldquo;What I Build&rdquo; Service Cards
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Configure capability cards with Lucide icon tiles, ceramic accent tones, and deliverables.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setItems((prev) => [
                  ...prev,
                  {
                    id: `srv-${Date.now()}`,
                    icon: "Layers",
                    accent: "blue",
                    badge: "Service",
                    title: "New Capability",
                    description: "",
                    deliverables: [],
                  },
                ])
              }
              className="ac-btn-secondary text-xs px-4 py-2 min-h-[40px]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Service
            </button>
            <button
              type="submit"
              disabled={savingServices}
              className="ac-btn-primary text-xs px-5 py-2 min-h-[40px] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {savingServices ? "Saving..." : "Save Services"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {items.map((srv, idx) => (
            <div key={srv.id || idx} className="ac-glass p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b border-hairline pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-steel">
                  Capability #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-crimsonTag hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Lucide Icon
                  </label>
                  <select
                    value={srv.icon}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, icon: e.target.value as StudioIconName }
                            : item
                        )
                      )
                    }
                    className="ac-input py-1.5 text-xs"
                  >
                    {STUDIO_ICON_NAMES.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Tile Tone
                  </label>
                  <select
                    value={srv.accent}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, accent: e.target.value as CeramicAccent }
                            : item
                        )
                      )
                    }
                    className="ac-input py-1.5 text-xs"
                  >
                    <option value="blue">Blue</option>
                    <option value="green">Green</option>
                    <option value="pink">Pink</option>
                    <option value="red">Red</option>
                    <option value="slate">Slate</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={srv.badge}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, badge: e.target.value } : item
                        )
                      )
                    }
                    className="ac-input py-1.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Title</label>
                <input
                  type="text"
                  value={srv.title}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item
                      )
                    )
                  }
                  className="ac-input text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={srv.description}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, description: e.target.value } : item
                      )
                    )
                  }
                  className="ac-input text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Deliverables (comma separated)
                </label>
                <input
                  type="text"
                  value={(srv.deliverables || []).join(", ")}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? {
                              ...item,
                              deliverables: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : item
                      )
                    )
                  }
                  className="ac-input text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </form>

      {/* SECTION 2: QUOTE BUILDER */}
      <form onSubmit={saveQuote} className="space-y-4 border-t border-hairline pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              Interactive Quote Builder Config
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Customize selectable deliverable, timeline, and budget chips plus submission labels.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingQb}
            className="ac-btn-primary text-xs px-5 py-2 min-h-[40px] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {savingQb ? "Saving..." : "Save Quote Builder"}
          </button>
        </div>

        <div className="ac-glass p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Eyebrow</label>
              <input
                type="text"
                value={qb.eyebrow}
                onChange={(e) => setQb({ ...qb, eyebrow: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Title</label>
              <input
                type="text"
                value={qb.title}
                onChange={(e) => setQb({ ...qb, title: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Subtitle</label>
            <textarea
              rows={2}
              value={qb.subtitle}
              onChange={(e) => setQb({ ...qb, subtitle: e.target.value })}
              className="ac-input text-sm"
            />
          </div>

          {/* Service Chips */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-navy">Service Chips</p>
            <div className="flex flex-wrap gap-2">
              {qb.serviceChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-porcelain px-3 py-1 text-xs font-semibold text-navy"
                >
                  {chip}
                  <button
                    type="button"
                    onClick={() =>
                      setQb({
                        ...qb,
                        serviceChips: qb.serviceChips.filter((c) => c !== chip),
                      })
                    }
                    className="text-steel hover:text-crimsonTag"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newServiceChip}
                  onChange={(e) => setNewServiceChip(e.target.value)}
                  placeholder="Add service..."
                  className="ac-input py-1 px-3 text-xs w-40 min-h-[34px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newServiceChip.trim();
                    if (!clean || qb.serviceChips.includes(clean)) return;
                    setQb({ ...qb, serviceChips: [...qb.serviceChips, clean] });
                    setNewServiceChip("");
                  }}
                  className="ac-btn-secondary py-1 px-3 text-xs min-h-[34px]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Timeline Chips */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-navy">Timeline Chips</p>
            <div className="flex flex-wrap gap-2">
              {qb.timelineChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-sage px-3 py-1 text-xs font-semibold text-navy"
                >
                  {chip}
                  <button
                    type="button"
                    onClick={() =>
                      setQb({
                        ...qb,
                        timelineChips: qb.timelineChips.filter((c) => c !== chip),
                      })
                    }
                    className="text-steel hover:text-crimsonTag"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newTimelineChip}
                  onChange={(e) => setNewTimelineChip(e.target.value)}
                  placeholder="Add timeline..."
                  className="ac-input py-1 px-3 text-xs w-40 min-h-[34px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newTimelineChip.trim();
                    if (!clean || qb.timelineChips.includes(clean)) return;
                    setQb({ ...qb, timelineChips: [...qb.timelineChips, clean] });
                    setNewTimelineChip("");
                  }}
                  className="ac-btn-secondary py-1 px-3 text-xs min-h-[34px]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Budget Chips */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-navy">Scope / Budget Tier Chips</p>
            <div className="flex flex-wrap gap-2">
              {qb.budgetChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-roseTag-soft px-3 py-1 text-xs font-semibold text-navy"
                >
                  {chip}
                  <button
                    type="button"
                    onClick={() =>
                      setQb({
                        ...qb,
                        budgetChips: qb.budgetChips.filter((c) => c !== chip),
                      })
                    }
                    className="text-steel hover:text-crimsonTag"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newBudgetChip}
                  onChange={(e) => setNewBudgetChip(e.target.value)}
                  placeholder="Add tier..."
                  className="ac-input py-1 px-3 text-xs w-40 min-h-[34px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newBudgetChip.trim();
                    if (!clean || qb.budgetChips.includes(clean)) return;
                    setQb({ ...qb, budgetChips: [...qb.budgetChips, clean] });
                    setNewBudgetChip("");
                  }}
                  className="ac-btn-secondary py-1 px-3 text-xs min-h-[34px]"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 border-t border-hairline pt-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Submit Button Label
              </label>
              <input
                type="text"
                value={qb.submitLabel}
                onChange={(e) => setQb({ ...qb, submitLabel: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                WhatsApp Button Label
              </label>
              <input
                type="text"
                value={qb.whatsappButtonLabel}
                onChange={(e) =>
                  setQb({ ...qb, whatsappButtonLabel: e.target.value })
                }
                className="ac-input text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={qb.enableWhatsappButton}
                  onChange={(e) =>
                    setQb({ ...qb, enableWhatsappButton: e.target.checked })
                  }
                  className="h-4 w-4 accent-royal"
                />
                Show 1-Tap WhatsApp Scope Button
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
