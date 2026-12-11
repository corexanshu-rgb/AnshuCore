import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import type { NotifyFn } from "@/components/admin/adminTypes";
import type { ProfileSettings } from "@/lib/types";

interface FooterContactTabProps {
  initialValue: ProfileSettings;
  onSaved: (next: ProfileSettings) => void;
  notify: NotifyFn;
}

export default function FooterContactTab({
  initialValue,
  onSaved,
  notify,
}: FooterContactTabProps) {
  const [form, setForm] = useState<ProfileSettings>(initialValue);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "profile", value: form }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving Contact & Footer settings.");
      } else {
        onSaved(form);
        notify("success", "Profile, floating action stack & footer saved.");
      }
    } catch {
      notify("error", "Network error saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Footer, Contact Details &amp; Floating Buttons
          </h2>
          <p className="text-xs sm:text-sm text-ink">
            Configure real contact numbers, floating WhatsApp &amp; Quick Support circle drawers, and non-GitHub social profiles.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="ac-btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Profile & Footer"}
        </button>
      </div>

      <div className="ac-glass p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Brand Name</label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Founder Name
            </label>
            <input
              type="text"
              value={form.founderName}
              onChange={(e) => setForm({ ...form, founderName: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Role Title
            </label>
            <input
              type="text"
              value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Copyright Text
            </label>
            <input
              type="text"
              value={form.copyrightText}
              onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-navy">Footer Bio</label>
          <textarea
            rows={2}
            value={form.footerBio}
            onChange={(e) => setForm({ ...form, footerBio: e.target.value })}
            className="ac-input text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-hairline pt-5 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Real Phone (blank hides phone links)
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Leave empty or enter real phone"
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Real WhatsApp Number (digits w/ country code)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="e.g. 91..."
              className="ac-input text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Working Hours
            </label>
            <input
              type="text"
              value={form.workingHours}
              onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
              className="ac-input text-sm"
            />
          </div>
        </div>

        <div className="border-t border-hairline pt-5 space-y-4">
          <h3 className="font-display text-base font-bold text-navy">
            Floating Bottom-Right Circle Buttons
          </h3>
          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={form.showFloatingWhatsapp}
                onChange={(e) =>
                  setForm({ ...form, showFloatingWhatsapp: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
              Show Glowing WhatsApp Circle Button
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={form.showFloatingSupport}
                onChange={(e) =>
                  setForm({ ...form, showFloatingSupport: e.target.checked })
                }
                className="h-4 w-4 accent-royal"
              />
              Show Quick Support Circle Button
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Default WhatsApp Message
              </label>
              <input
                type="text"
                value={form.whatsappDefaultMessage}
                onChange={(e) =>
                  setForm({ ...form, whatsappDefaultMessage: e.target.value })
                }
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Quick Support Drawer Title
              </label>
              <input
                type="text"
                value={form.supportDrawerTitle}
                onChange={(e) =>
                  setForm({ ...form, supportDrawerTitle: e.target.value })
                }
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Quick Support Drawer Subtitle
              </label>
              <input
                type="text"
                value={form.supportDrawerSubtitle}
                onChange={(e) =>
                  setForm({ ...form, supportDrawerSubtitle: e.target.value })
                }
                className="ac-input text-xs"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-hairline pt-5 space-y-3">
          <h3 className="font-display text-base font-bold text-navy">
            Social Links (Blank hides cleanly)
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
            {(["instagram", "linkedin", "twitter", "youtube", "telegram"] as const).map(
              (network) => (
                <div key={network}>
                  <label className="mb-1 block text-xs font-semibold capitalize text-navy">
                    {network}
                  </label>
                  <input
                    type="url"
                    value={form.social[network] || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        social: { ...form.social, [network]: e.target.value },
                      })
                    }
                    placeholder="https://..."
                    className="ac-input text-xs"
                  />
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
