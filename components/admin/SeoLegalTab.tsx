import { useState, type FormEvent } from "react";
import { KeyRound, Plus, Save, Trash2 } from "lucide-react";
import WebpImageUploader from "@/components/admin/WebpImageUploader";
import type { NotifyFn } from "@/components/admin/adminTypes";
import type { SeoLegalSettings } from "@/lib/types";

interface SeoLegalTabProps {
  initialValue: SeoLegalSettings;
  onSaved: (next: SeoLegalSettings) => void;
  notify: NotifyFn;
}

export default function SeoLegalTab({
  initialValue,
  onSaved,
  notify,
}: SeoLegalTabProps) {
  const [form, setForm] = useState<SeoLegalSettings>(initialValue);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPass, setUpdatingPass] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "seo_legal", value: form }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Failed saving SEO & Legal settings.");
      } else {
        onSaved(form);
        notify("success", "Global SEO, Support FAQs & Legal policies saved.");
      }
    } catch {
      notify("error", "Network error saving SEO & Legal.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || newPassword !== confirmPassword) {
      notify("error", "Check current password and matching new passwords.");
      return;
    }

    setUpdatingPass(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Password update failed.");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        notify("success", "Admin password rotated successfully.");
      }
    } catch {
      notify("error", "Network error updating password.");
    } finally {
      setUpdatingPass(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">
              SEO, OG Image, FAQs &amp; Legal Policies
            </h2>
            <p className="text-xs sm:text-sm text-ink">
              Manage Search Engine metadata, Google Site Verification, Support FAQs, Privacy Policy, and Terms of Service.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="ac-btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save SEO & Legal"}
          </button>
        </div>

        <div className="ac-glass p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Global SEO Title
              </label>
              <input
                type="text"
                value={form.siteTitle}
                onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Canonical Base URL
              </label>
              <input
                type="url"
                value={form.canonicalBase}
                onChange={(e) => setForm({ ...form, canonicalBase: e.target.value })}
                className="ac-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-navy">
              Global Meta Description
            </label>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="ac-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Meta Keywords
              </label>
              <input
                type="text"
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                className="ac-input text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                Google Site Verification Code
              </label>
              <input
                type="text"
                value={form.googleSiteVerification}
                onChange={(e) =>
                  setForm({ ...form, googleSiteVerification: e.target.value })
                }
                placeholder="google-site-verification token"
                className="ac-input text-xs"
              />
            </div>
          </div>

          <WebpImageUploader
            label="Default Open Graph Share Banner"
            value={form.ogImage}
            folder="seo"
            onChange={(url) => setForm({ ...form, ogImage: url })}
            notify={notify}
          />

          {/* Support FAQs */}
          <div className="border-t border-hairline pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-navy">
                Support Center FAQs (`/support`)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    supportFaqs: [
                      ...(form.supportFaqs || []),
                      {
                        id: `faq-${Date.now()}`,
                        question: "New FAQ Question?",
                        answer: "",
                      },
                    ],
                  })
                }
                className="ac-btn-secondary py-1.5 px-3 text-xs min-h-[36px]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add FAQ
              </button>
            </div>

            <div className="space-y-3">
              {(form.supportFaqs || []).map((faq, idx) => (
                <div
                  key={faq.id || idx}
                  className="rounded-2xl border border-hairline bg-porcelain p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          supportFaqs: form.supportFaqs.map((f, i) =>
                            i === idx ? { ...f, question: e.target.value } : f
                          ),
                        })
                      }
                      className="ac-input text-sm font-semibold flex-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          supportFaqs: form.supportFaqs.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-crimsonTag p-1.5"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        supportFaqs: form.supportFaqs.map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f
                        ),
                      })
                    }
                    className="ac-input text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Privacy & Terms */}
          <div className="grid grid-cols-1 gap-6 border-t border-hairline pt-5 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-navy">Privacy Policy Content</label>
                <input
                  type="text"
                  value={form.privacyLastUpdated}
                  onChange={(e) =>
                    setForm({ ...form, privacyLastUpdated: e.target.value })
                  }
                  className="ac-input py-1 px-2 text-xs w-36 min-h-[34px]"
                />
              </div>
              <textarea
                rows={6}
                value={form.privacyContent}
                onChange={(e) => setForm({ ...form, privacyContent: e.target.value })}
                className="ac-input text-xs"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-navy">
                  Terms of Service Content
                </label>
                <input
                  type="text"
                  value={form.termsLastUpdated}
                  onChange={(e) =>
                    setForm({ ...form, termsLastUpdated: e.target.value })
                  }
                  className="ac-input py-1 px-2 text-xs w-36 min-h-[34px]"
                />
              </div>
              <textarea
                rows={6}
                value={form.termsContent}
                onChange={(e) => setForm({ ...form, termsContent: e.target.value })}
                className="ac-input text-xs"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Password Rotation */}
      <form onSubmit={handlePasswordChange} className="ac-glass p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-royal" />
          <h3 className="font-display text-lg font-bold text-navy">
            Admin Account Security (Supabase Auth)
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="ac-input text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="ac-input text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="ac-input text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={updatingPass}
          className="ac-btn-secondary text-xs px-5 py-2.5 disabled:opacity-60"
        >
          {updatingPass ? "Updating..." : "Update Admin Password"}
        </button>
      </form>
    </div>
  );
}
