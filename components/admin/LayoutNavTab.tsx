import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { STUDIO_ICON_NAMES } from "@/lib/iconRegistry";
import type { NotifyFn } from "@/components/admin/adminTypes";
import type {
  LayoutConfigSettings,
  NavigationSettings,
  SectionLayoutVariant,
  StudioIconName,
} from "@/lib/types";

interface LayoutNavTabProps {
  initialLayout: LayoutConfigSettings;
  initialNavigation: NavigationSettings;
  onLayoutSaved: (next: LayoutConfigSettings) => void;
  onNavigationSaved: (next: NavigationSettings) => void;
  notify: NotifyFn;
}

export default function LayoutNavTab({
  initialLayout,
  initialNavigation,
  onLayoutSaved,
  onNavigationSaved,
  notify,
}: LayoutNavTabProps) {
  const [layout, setLayout] = useState<LayoutConfigSettings>(() => ({
    ...initialLayout,
    sections: [...(initialLayout.sections || [])].sort((a, b) => a.order - b.order),
  }));
  const [nav, setNav] = useState<NavigationSettings>(() => ({
    ...initialNavigation,
    links: [...(initialNavigation.links || [])].sort((a, b) => a.order - b.order),
  }));
  const [savingLayout, setSavingLayout] = useState(false);
  const [savingNav, setSavingNav] = useState(false);

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= layout.sections.length) return;
    const copy = [...layout.sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setLayout({
      ...layout,
      sections: copy.map((sec, i) => ({ ...sec, order: i + 1 })),
    });
  };

  const moveNavLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= nav.links.length) return;
    const copy = [...nav.links];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setNav({
      ...nav,
      links: copy.map((lnk, i) => ({ ...lnk, order: i + 1 })),
    });
  };

  const saveLayoutConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSavingLayout(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "layout_config", value: layout }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving layout config.");
      } else {
        onLayoutSaved(layout);
        notify("success", "Homepage section order & 3D settings saved.");
      }
    } catch {
      notify("error", "Network error saving layout config.");
    } finally {
      setSavingLayout(false);
    }
  };

  const saveNavigation = async (e: FormEvent) => {
    e.preventDefault();
    setSavingNav(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "navigation", value: nav }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving navigation settings.");
      } else {
        onNavigationSaved(nav);
        notify("success", "Navbar & mobile bottom dock saved.");
      }
    } catch {
      notify("error", "Network error saving navigation.");
    } finally {
      setSavingNav(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: HOMEPAGE LAYOUT & 3D ENGINES */}
      <form onSubmit={saveLayoutConfig} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              Homepage Layout, Order &amp; 3D Control
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Decide exactly which homepage block goes first, toggle sections ON/OFF, pick layout variants, and control Background Glass Ribbon &amp; Hero Live Preview.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingLayout}
            className="ac-btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingLayout ? "Saving..." : "Save Section Layout"}
          </button>
        </div>

        <div className="ac-glass p-6 space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex min-h-[46px] items-center justify-between rounded-2xl border border-hairline bg-porcelain px-4 py-2 text-xs sm:text-sm font-semibold text-navy cursor-pointer">
              <span>Auto-Hide Empty Sections</span>
              <input
                type="checkbox"
                checked={layout.hideEmptySections}
                onChange={(e) =>
                  setLayout({ ...layout, hideEmptySections: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
            </label>
            <label className="flex min-h-[46px] items-center justify-between rounded-2xl border border-hairline bg-porcelain px-4 py-2 text-xs sm:text-sm font-semibold text-navy cursor-pointer">
              <span>Background Glass Ribbon &amp; Floating Icons</span>
              <input
                type="checkbox"
                checked={layout.ribbon3dEnabled}
                onChange={(e) =>
                  setLayout({ ...layout, ribbon3dEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
            </label>
            <label className="flex min-h-[46px] items-center justify-between rounded-2xl border border-hairline bg-porcelain px-4 py-2 text-xs sm:text-sm font-semibold text-navy cursor-pointer">
              <span>Hero Live Preview Showcase</span>
              <input
                type="checkbox"
                checked={layout.hero3dSlabEnabled}
                onChange={(e) =>
                  setLayout({ ...layout, hero3dSlabEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
            </label>
          </div>

          <div className="space-y-3">
            {layout.sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="rounded-2xl border border-hairline bg-porcelain p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-royal-soft text-xs font-extrabold text-royal">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-navy">
                      {sec.label}
                    </p>
                    <p className="text-[11px] font-mono text-steel">{sec.id}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {(sec.id === "websites" || sec.id === "apks") && (
                    <select
                      value={sec.variant || "default"}
                      onChange={(e) =>
                        setLayout({
                          ...layout,
                          sections: layout.sections.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  variant: e.target.value as SectionLayoutVariant,
                                }
                              : item
                          ),
                        })
                      }
                      className="ac-input py-1.5 px-3 text-xs w-auto min-h-[38px]"
                    >
                      {sec.id === "websites" ? (
                        <>
                          <option value="staggered-editorial">Staggered Editorial</option>
                          <option value="clean-grid">Clean Grid</option>
                        </>
                      ) : (
                        <>
                          <option value="asymmetric-spotlight">Asymmetric Spotlight</option>
                          <option value="clean-grid">Clean Grid</option>
                        </>
                      )}
                    </select>
                  )}

                  <label className="inline-flex items-center gap-2 rounded-full border border-hairline bg-ceramic px-3 py-1.5 text-xs font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.enabled}
                      onChange={(e) =>
                        setLayout({
                          ...layout,
                          sections: layout.sections.map((item, i) =>
                            i === idx ? { ...item, enabled: e.target.checked } : item
                          ),
                        })
                      }
                      className="h-3.5 w-3.5 accent-royal"
                    />
                    Visible
                  </label>

                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    aria-label={`Move ${sec.label} up`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy disabled:opacity-35"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === layout.sections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    aria-label={`Move ${sec.label} down`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy disabled:opacity-35"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* SECTION 2: NAVIGATION & MOBILE BOTTOM DOCK MANAGER */}
      <form onSubmit={saveNavigation} className="space-y-5 border-t border-hairline pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              Navbar &amp; Mobile Bottom Dock Manager
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Customize labels, destinations, Lucide icons, desktop links, and up to 5 thumb-dock shortcuts.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setNav({
                  ...nav,
                  links: [
                    ...nav.links,
                    {
                      id: `nav-${Date.now()}`,
                      label: "New Link",
                      mobileLabel: "",
                      href: "/",
                      icon: "Compass",
                      order: nav.links.length + 1,
                      enabled: true,
                      showInDesktopNav: true,
                      showInMobileDock: false,
                    },
                  ],
                })
              }
              className="ac-btn-secondary text-xs px-4 py-2 min-h-[40px]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Nav Link
            </button>
            <button
              type="submit"
              disabled={savingNav}
              className="ac-btn-primary text-xs px-5 py-2 min-h-[40px] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {savingNav ? "Saving..." : "Save Navigation"}
            </button>
          </div>
        </div>

        <div className="ac-glass p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Desktop Navbar Primary CTA Label
              </label>
              <input
                type="text"
                value={nav.ctaLabel}
                onChange={(e) => setNav({ ...nav, ctaLabel: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Desktop Navbar Primary CTA Link
              </label>
              <input
                type="text"
                value={nav.ctaHref}
                onChange={(e) => setNav({ ...nav, ctaHref: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-hairline pt-4">
            {nav.links.map((lnk, idx) => (
              <div
                key={lnk.id || idx}
                className="rounded-2xl border border-hairline bg-porcelain p-4 grid grid-cols-1 gap-3 lg:grid-cols-12 items-center"
              >
                <div className="lg:col-span-3">
                  <label className="mb-1 block text-[11px] font-semibold text-steel">
                    Label
                  </label>
                  <input
                    type="text"
                    value={lnk.label}
                    onChange={(e) =>
                      setNav({
                        ...nav,
                        links: nav.links.map((l, i) =>
                          i === idx ? { ...l, label: e.target.value } : l
                        ),
                      })
                    }
                    className="ac-input py-1.5 text-xs"
                  />
                </div>
                <div className="lg:col-span-3">
                  <label className="mb-1 block text-[11px] font-semibold text-steel">
                    Href
                  </label>
                  <input
                    type="text"
                    value={lnk.href}
                    onChange={(e) =>
                      setNav({
                        ...nav,
                        links: nav.links.map((l, i) =>
                          i === idx ? { ...l, href: e.target.value } : l
                        ),
                      })
                    }
                    className="ac-input py-1.5 text-xs"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-steel">
                    Lucide Icon
                  </label>
                  <select
                    value={lnk.icon}
                    onChange={(e) =>
                      setNav({
                        ...nav,
                        links: nav.links.map((l, i) =>
                          i === idx
                            ? { ...l, icon: e.target.value as StudioIconName }
                            : l
                        ),
                      })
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

                <div className="lg:col-span-4">
                  <label className="mb-1 block text-[11px] font-semibold text-steel">
                    Mobile Label (optional)
                  </label>
                  <input
                    type="text"
                    value={lnk.mobileLabel || ""}
                    placeholder={lnk.label}
                    onChange={(e) =>
                      setNav({
                        ...nav,
                        links: nav.links.map((l, i) =>
                          i === idx ? { ...l, mobileLabel: e.target.value } : l
                        ),
                      })
                    }
                    className="ac-input py-1.5 text-xs"
                  />
                </div>

                <div className="lg:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline/70">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lnk.enabled}
                        onChange={(e) =>
                          setNav({
                            ...nav,
                            links: nav.links.map((l, i) =>
                              i === idx ? { ...l, enabled: e.target.checked } : l
                            ),
                          })
                        }
                        className="h-3.5 w-3.5 accent-royal"
                      />
                      Enabled
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lnk.showInDesktopNav !== false}
                        onChange={(e) =>
                          setNav({
                            ...nav,
                            links: nav.links.map((l, i) =>
                              i === idx
                                ? { ...l, showInDesktopNav: e.target.checked }
                                : l
                            ),
                          })
                        }
                        className="h-3.5 w-3.5 accent-royal"
                      />
                      Desktop Bar
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lnk.showInMobileDock}
                        onChange={(e) =>
                          setNav({
                            ...nav,
                            links: nav.links.map((l, i) =>
                              i === idx
                                ? { ...l, showInMobileDock: e.target.checked }
                                : l
                            ),
                          })
                        }
                        className="h-3.5 w-3.5 accent-royal"
                      />
                      Mobile Dock
                    </label>
                  </div>

                  <div className="flex items-center gap-2">

                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveNavLink(idx, -1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === nav.links.length - 1}
                    onClick={() => moveNavLink(idx, 1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-ceramic text-navy disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setNav({
                        ...nav,
                        links: nav.links.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-crimsonTag-soft text-crimsonTag"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
