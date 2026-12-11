import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Lock, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import WebpImageUploader from "@/components/admin/WebpImageUploader";
import AppIcon from "@/components/AppIcon";
import type { ConfirmDeleteFn, NotifyFn } from "@/components/admin/adminTypes";
import type { AdminApkItem, ApkChangelogEntry } from "@/lib/types";

interface ApksTabProps {
  categories: string[];
  onCategoriesSaved: (nextCategories: string[]) => void;
  notify: NotifyFn;
  onConfirmDelete: ConfirmDeleteFn;
}

const EMPTY_APK: Partial<AdminApkItem> = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  category: "Utilities",
  version: "1.0.0",
  size_formatted: "15 MB",
  min_android: "8.0 and up",
  age_rating: "Rated for 3+",
  developer: "AnshuCore",
  icon_url: "",
  screenshots: [],
  features: [],
  changelog: [],
  download_source_url: "",
  github_repo_private: "",
  is_featured: false,
  published: true,
  sort_order: 1,
};

export default function ApksTab({
  categories,
  onCategoriesSaved,
  notify,
  onConfirmDelete,
}: ApksTabProps) {
  const [apks, setApks] = useState<AdminApkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newCategory, setNewCategory] = useState("");
  const [savingCategories, setSavingCategories] = useState(false);

  const [editing, setEditing] = useState<Partial<AdminApkItem> | null>(null);
  const [featuresText, setFeaturesText] = useState("");
  const [screenshotsList, setScreenshotsList] = useState<string[]>([]);
  const [newShotUrl, setNewShotUrl] = useState("");
  const [changelog, setChangelog] = useState<ApkChangelogEntry[]>([]);
  const [savingApk, setSavingApk] = useState(false);

  const loadApks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/apks");
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed loading APKs.");
      } else {
        setApks(json.apks || []);
      }
    } catch {
      notify("error", "Network error fetching APKs.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadApks();
  }, [loadApks]);

  const persistCategories = async (nextList: string[]) => {
    setSavingCategories(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "apk_categories",
          value: { categories: nextList },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed updating categories.");
      } else {
        onCategoriesSaved(nextList);
        notify("success", "APK categories updated.");
      }
    } catch {
      notify("error", "Network error saving categories.");
    } finally {
      setSavingCategories(false);
    }
  };

  const openEditor = (apk: Partial<AdminApkItem>) => {
    setEditing({ ...EMPTY_APK, ...apk });
    setFeaturesText((apk.features || []).join("\n"));
    setScreenshotsList(apk.screenshots || []);
    setNewShotUrl("");
    setChangelog(apk.changelog || []);
  };

  const handleSaveApk = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSavingApk(true);
    const payload = {
      ...editing,
      features: featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      screenshots: screenshotsList,
      changelog: changelog.filter((c) => c.version.trim() || c.notes.trim()),
    };

    try {
      const res = await fetch("/api/admin/apks", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Could not save APK.");
      } else {
        notify("success", "APK saved & public routes revalidated.");
        setEditing(null);
        await loadApks();
      }
    } catch {
      notify("error", "Network error saving APK.");
    } finally {
      setSavingApk(false);
    }
  };

  const handleDeleteApk = (apk: AdminApkItem) => {
    onConfirmDelete(
      "Delete APK Release",
      `Remove "${apk.name}" and its private download configuration permanently?`,
      async () => {
        const res = await fetch(`/api/admin/apks?id=${encodeURIComponent(apk.id)}`, {
          method: "DELETE",
        });
        const json = await res.json();
        if (!res.ok) {
          notify("error", json.error || "Could not delete APK.");
        } else {
          notify("success", "APK release deleted.");
          await loadApks();
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            APK Vault CRUD &amp; Private Sources
          </h2>
          <p className="text-xs sm:text-sm text-ink">
            Manage Android APK releases, categories, WebP icons/screenshots, and server-only download links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor({ ...EMPTY_APK, sort_order: apks.length + 1 })}
          className="ac-btn-primary text-xs px-5 py-2.5"
        >
          <Plus className="h-4 w-4" />
          Add APK Release
        </button>
      </div>

      {/* Category Chips */}
      <div className="ac-glass p-5 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-steel">
          APK Vault Categories
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-porcelain px-3 py-1 text-xs font-semibold text-navy"
            >
              {cat}
              <button
                type="button"
                disabled={savingCategories || categories.length <= 1}
                onClick={() => persistCategories(categories.filter((c) => c !== cat))}
                className="text-steel hover:text-crimsonTag disabled:opacity-30"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category..."
              className="ac-input py-1.5 px-3 text-xs w-40 min-h-[36px]"
            />
            <button
              type="button"
              disabled={savingCategories}
              onClick={() => {
                const clean = newCategory.trim();
                if (!clean || categories.includes(clean)) return;
                setNewCategory("");
                persistCategories([...categories, clean]);
              }}
              className="ac-btn-secondary py-1.5 px-3 text-xs min-h-[36px]"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSaveApk} className="ac-glass p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="font-display text-lg font-bold text-navy">
              {editing.id ? `Edit APK: ${editing.name}` : "Publish APK Release"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-hairline bg-ceramic p-1.5 text-steel hover:text-navy"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">App Name *</label>
              <input
                type="text"
                required
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">URL Slug</label>
              <input
                type="text"
                value={editing.slug || ""}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Category</label>
              <select
                value={editing.category || categories[0]}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="ac-input text-sm"
              >
                {Array.from(new Set([...categories, editing.category || "Utilities"])).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Version</label>
              <input
                type="text"
                value={editing.version || ""}
                onChange={(e) => setEditing({ ...editing, version: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Size</label>
              <input
                type="text"
                value={editing.size_formatted || ""}
                onChange={(e) => setEditing({ ...editing, size_formatted: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Min Android</label>
              <input
                type="text"
                value={editing.min_android || ""}
                onChange={(e) => setEditing({ ...editing, min_android: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Age Rating</label>
              <input
                type="text"
                value={editing.age_rating || ""}
                onChange={(e) => setEditing({ ...editing, age_rating: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Sort Order</label>
              <input
                type="number"
                value={editing.sort_order ?? 1}
                onChange={(e) =>
                  setEditing({ ...editing, sort_order: Number(e.target.value) })
                }
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Developer</label>
              <input
                type="text"
                value={editing.developer || ""}
                onChange={(e) => setEditing({ ...editing, developer: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Short Tagline</label>
              <input
                type="text"
                value={editing.tagline || ""}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Description</label>
            <textarea
              rows={3}
              value={editing.description || ""}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="ac-input text-sm"
            />
          </div>

          <WebpImageUploader
            label="App Icon"
            value={editing.icon_url || ""}
            folder="apks"
            onChange={(url) => setEditing({ ...editing, icon_url: url })}
            notify={notify}
          />

          <div className="rounded-2xl border border-hairline bg-porcelain p-4 space-y-3">
            <WebpImageUploader
              label="Add Screenshot (Auto WebP)"
              value={newShotUrl}
              folder="apks"
              onChange={(url) => {
                if (url) {
                  setScreenshotsList((prev) => [...prev, url]);
                  setNewShotUrl("");
                }
              }}
              notify={notify}
            />
            {screenshotsList.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {screenshotsList.map((shot, idx) => (
                  <div
                    key={`${shot}-${idx}`}
                    className="relative h-24 w-14 overflow-hidden rounded-xl border border-hairline bg-ceramic"
                  >
                    <img src={shot} alt={`Screenshot ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setScreenshotsList((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute right-1 top-1 rounded-full bg-ceramic/90 p-0.5 text-crimsonTag shadow"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Private Download Source (Never returned publicly) */}
          <div className="rounded-2xl border border-hairline bg-mist/70 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-royal">
              <Lock className="h-3.5 w-3.5" />
              Private APK Download Resolution (`apk_sources`)
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Download Source URL (`https://...` or `AUTO_GITHUB`)
                </label>
                <input
                  type="text"
                  value={editing.download_source_url || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, download_source_url: e.target.value })
                  }
                  placeholder="https://... or AUTO_GITHUB"
                  className="ac-input text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Private Release Repo (`owner/repo` when using `AUTO_GITHUB`)
                </label>
                <input
                  type="text"
                  value={editing.github_repo_private || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, github_repo_private: e.target.value })
                  }
                  placeholder="owner/repo"
                  className="ac-input text-xs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Features (one per line)
              </label>
              <textarea
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="ac-input text-xs"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-navy">Changelog</label>
                <button
                  type="button"
                  onClick={() =>
                    setChangelog((prev) => [
                      {
                        version: editing.version || "1.0.0",
                        date: new Date().toISOString().split("T")[0],
                        notes: "",
                      },
                      ...prev,
                    ])
                  }
                  className="text-xs font-bold text-royal hover:underline"
                >
                  + Add Entry
                </button>
              </div>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {changelog.map((entry, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-hairline bg-porcelain p-2.5 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Version"
                        value={entry.version}
                        onChange={(e) =>
                          setChangelog((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, version: e.target.value } : item
                            )
                          )
                        }
                        className="ac-input py-1 px-2 text-xs w-24 min-h-[34px]"
                      />
                      <input
                        type="text"
                        placeholder="Date"
                        value={entry.date}
                        onChange={(e) =>
                          setChangelog((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, date: e.target.value } : item
                            )
                          )
                        }
                        className="ac-input py-1 px-2 text-xs flex-1 min-h-[34px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setChangelog((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-crimsonTag"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Release notes..."
                      value={entry.notes}
                      onChange={(e) =>
                        setChangelog((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, notes: e.target.value } : item
                          )
                        )
                      }
                      className="ac-input py-1 px-2 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-hairline pt-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_featured)}
                onChange={(e) =>
                  setEditing({ ...editing, is_featured: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
              Spotlight Featured APK
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published !== false}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="h-4 w-4 accent-royal"
              />
              Published
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="ac-btn-secondary text-xs px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingApk}
              className="ac-btn-primary text-xs px-5 py-2 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingApk ? "Saving..." : "Save APK"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="ac-glass p-8 text-center text-sm text-steel">Loading...</div>
      ) : apks.length === 0 ? (
        <div className="ac-glass p-8 text-center text-sm text-steel">
          No APKs in Supabase yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {apks.map((apk) => (
            <div key={apk.id} className="ac-glass p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <AppIcon
                  name={apk.name}
                  iconUrl={apk.icon_url}
                  category={apk.category}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-mist px-2.5 py-0.5 text-[10px] font-bold text-ink">
                      {apk.category}
                    </span>
                    {apk.is_featured && (
                      <span className="rounded-full bg-crimsonTag-soft px-2.5 py-0.5 text-[10px] font-bold text-crimsonTag">
                        Spotlight
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        apk.published
                          ? "bg-emeraldTag-soft text-emeraldTag"
                          : "bg-mist text-steel"
                      }`}
                    >
                      {apk.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-navy truncate">
                    {apk.name}{" "}
                    <span className="text-xs font-normal text-steel">v{apk.version}</span>
                  </h3>
                  <p className="text-xs text-ink line-clamp-1">{apk.tagline}</p>
                  <p className="mt-1 text-[11px] text-steel">
                    Source: {apk.download_source_url ? "Configured" : "Not Set"} &middot;{" "}
                    {apk.download_count.toLocaleString()} installs
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-hairline pt-3">
                <button
                  type="button"
                  onClick={() => openEditor(apk)}
                  className="ac-btn-secondary px-3 py-1.5 text-xs min-h-[38px]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteApk(apk)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-hairline bg-crimsonTag-soft px-3 py-1.5 text-xs font-semibold text-crimsonTag hover:bg-crimsonTag hover:text-paper transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
