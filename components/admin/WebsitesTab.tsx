import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ExternalLink, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import WebpImageUploader from "@/components/admin/WebpImageUploader";
import type { ConfirmDeleteFn, NotifyFn } from "@/components/admin/adminTypes";
import type { Project } from "@/lib/types";

interface WebsitesTabProps {
  notify: NotifyFn;
  onConfirmDelete: ConfirmDeleteFn;
}

const EMPTY_PROJ: Partial<Project> = {
  title: "",
  slug: "",
  category: "Web Platform",
  year: String(new Date().getFullYear()),
  summary: "",
  highlights: [],
  tech_stack: [],
  thumbnail_url: "",
  gallery_urls: [],
  live_url: "",
  featured: true,
  published: true,
  sort_order: 1,
};

export default function WebsitesTab({ notify, onConfirmDelete }: WebsitesTabProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [highlightsText, setHighlightsText] = useState("");
  const [techText, setTechText] = useState("");
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed loading websites.");
      } else {
        setProjects(json.projects || []);
      }
    } catch {
      notify("error", "Network error loading websites.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openEditor = (proj: Partial<Project>) => {
    setEditing({ ...EMPTY_PROJ, ...proj });
    setHighlightsText((proj.highlights || []).join("\n"));
    setTechText((proj.tech_stack || []).join(", "));
    setGalleryUrls(proj.gallery_urls || []);
    setNewGalleryUrl("");
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    setSaving(true);
    const payload = {
      ...editing,
      highlights: highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      tech_stack: techText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      gallery_urls: galleryUrls,
    };

    try {
      const res = await fetch("/api/admin/projects", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving website project.");
      } else {
        notify("success", "Website saved & public routes revalidated.");
        setEditing(null);
        await loadProjects();
      }
    } catch {
      notify("error", "Network error saving website.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (proj: Project) => {
    onConfirmDelete(
      "Delete Website Project",
      `Permanently remove "${proj.title}" from Supabase?`,
      async () => {
        const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(proj.id)}`, {
          method: "DELETE",
        });
        const json = await res.json();
        if (!res.ok) {
          notify("error", json.error || "Could not delete website.");
        } else {
          notify("success", "Website project deleted.");
          await loadProjects();
        }
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Websites Showcase CRUD
          </h2>
          <p className="text-xs sm:text-sm text-ink">
            Manage live website cards, screenshots (auto-converted to WebP), highlights, and homepage order.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor({ ...EMPTY_PROJ, sort_order: projects.length + 1 })}
          className="ac-btn-primary text-xs px-5 py-2.5"
        >
          <Plus className="h-4 w-4" />
          Add Website
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="ac-glass p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="font-display text-lg font-bold text-navy">
              {editing.id ? `Edit: ${editing.title}` : "Publish Website"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-hairline bg-ceramic p-1.5 text-steel hover:text-navy"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Title *
              </label>
              <input
                type="text"
                required
                value={editing.title || ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                value={editing.slug || ""}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="ac-input text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Category
              </label>
              <input
                type="text"
                value={editing.category || ""}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="ac-input text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Year
                </label>
                <input
                  type="text"
                  value={editing.year || ""}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                  className="ac-input text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">
                  Sort Order
                </label>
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
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Live Production URL (https://...)
            </label>
            <input
              type="url"
              value={editing.live_url || ""}
              onChange={(e) => setEditing({ ...editing, live_url: e.target.value })}
              placeholder="https://example.in"
              className="ac-input text-sm"
            />
          </div>

          <WebpImageUploader
            label="Primary Thumbnail Screenshot"
            value={editing.thumbnail_url || ""}
            folder="websites"
            onChange={(url) => setEditing({ ...editing, thumbnail_url: url })}
            notify={notify}
          />

          <div className="rounded-2xl border border-hairline bg-porcelain p-4 space-y-3">
            <WebpImageUploader
              label="Add Gallery Screenshot (Optional)"
              value={newGalleryUrl}
              folder="websites"
              onChange={(url) => {
                if (url) {
                  setGalleryUrls((prev) => [...prev, url]);
                  setNewGalleryUrl("");
                }
              }}
              notify={notify}
            />
            {galleryUrls.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {galleryUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative h-20 w-32 overflow-hidden rounded-xl border border-hairline bg-ceramic"
                  >
                    <img src={url} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Project Summary
            </label>
            <textarea
              rows={3}
              value={editing.summary || ""}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className="ac-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Highlights Checklist (one per line)
              </label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Tech Stack Tags (comma separated)
              </label>
              <textarea
                rows={4}
                value={techText}
                onChange={(e) => setTechText(e.target.value)}
                className="ac-input text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-hairline pt-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="h-4 w-4 accent-royal"
              />
              Featured on Homepage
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
              disabled={saving}
              className="ac-btn-primary text-xs px-5 py-2 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Website"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="ac-glass p-8 text-center text-sm text-steel">Loading...</div>
      ) : projects.length === 0 ? (
        <div className="ac-glass p-8 text-center text-sm text-steel">
          No websites in Supabase yet. Click &ldquo;Add Website&rdquo; to publish one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {projects.map((proj) => (
            <div key={proj.id} className="ac-glass p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-royal-soft px-2.5 py-0.5 text-[11px] font-bold text-royal">
                      {proj.category}
                    </span>
                    {proj.featured && (
                      <span className="rounded-full bg-roseTag-soft px-2.5 py-0.5 text-[11px] font-bold text-roseTag">
                        Featured
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        proj.published
                          ? "bg-emeraldTag-soft text-emeraldTag"
                          : "bg-mist text-steel"
                      }`}
                    >
                      {proj.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-steel">
                    #{proj.sort_order} &middot; {proj.year}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-bold text-navy">
                  {proj.title}
                </h3>
                <p className="mt-1 text-xs text-ink line-clamp-2">{proj.summary}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                {proj.live_url ? (
                  <a
                    href={proj.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
                  >
                    Visit Site <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-steel">No URL</span>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditor(proj)}
                    className="ac-btn-secondary px-3 py-1.5 text-xs min-h-[38px]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-hairline bg-crimsonTag-soft px-3 py-1.5 text-xs font-semibold text-crimsonTag hover:bg-crimsonTag hover:text-paper transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
