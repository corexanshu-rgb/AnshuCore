import { useCallback, useEffect, useState } from "react";
import { Check, RefreshCw, Save, Star, Trash2, X } from "lucide-react";
import type { ConfirmDeleteFn, NotifyFn } from "@/components/admin/adminTypes";
import type { Enquiry, EnquiryStatus, Review, ReviewStatus } from "@/lib/types";

interface InboxReviewsTabProps {
  notify: NotifyFn;
  onConfirmDelete: ConfirmDeleteFn;
}

const SOURCE_FILTERS = ["all", "quote", "contact", "support"] as const;
const STATUS_OPTIONS: EnquiryStatus[] = [
  "New",
  "In Progress",
  "Replied",
  "Archived",
];

export default function InboxReviewsTab({
  notify,
  onConfirmDelete,
}: InboxReviewsTabProps) {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [reviewFilter, setReviewFilter] = useState<string>("All");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, EnquiryStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [enqRes, revRes] = await Promise.all([
        fetch("/api/admin/enquiries"),
        fetch("/api/admin/reviews"),
      ]);
      const enqJson = await enqRes.json();
      const revJson = await revRes.json();

      if (enqRes.ok) {
        const list: Enquiry[] = enqJson.enquiries || [];
        setEnquiries(list);
        const notes: Record<string, string> = {};
        const statuses: Record<string, EnquiryStatus> = {};
        list.forEach((item) => {
          notes[item.id] = item.admin_notes || "";
          statuses[item.id] = item.status;
        });
        setNoteDrafts(notes);
        setStatusDrafts(statuses);
      } else {
        notify("error", enqJson.error || "Failed loading enquiries.");
      }

      if (revRes.ok) {
        setReviews(revJson.reviews || []);
      } else {
        notify("error", revJson.error || "Failed loading reviews.");
      }
    } catch {
      notify("error", "Network error loading inbox & reviews.");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredEnquiries =
    sourceFilter === "all"
      ? enquiries
      : enquiries.filter((item) => item.source === sourceFilter);

  const filteredReviews =
    reviewFilter === "All"
      ? reviews
      : reviews.filter((r) => r.status === reviewFilter);

  const handleSaveEnquiry = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: statusDrafts[id],
          admin_notes: noteDrafts[id] ?? "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Could not update enquiry.");
      } else {
        notify("success", "Enquiry updated cleanly.");
        setEnquiries((prev) =>
          prev.map((item) => (item.id === id ? json.enquiry : item))
        );
      }
    } catch {
      notify("error", "Network error updating enquiry.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteEnquiry = (item: Enquiry) => {
    onConfirmDelete(
      "Delete Enquiry",
      `Remove message from "${item.name}" (${item.email})?`,
      async () => {
        const res = await fetch(
          `/api/admin/enquiries?id=${encodeURIComponent(item.id)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          notify("error", "Could not delete enquiry.");
        } else {
          notify("success", "Enquiry deleted.");
          setEnquiries((prev) => prev.filter((e) => e.id !== item.id));
        }
      }
    );
  };

  const handleModerateReview = async (id: string, status: ReviewStatus) => {
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("error", json.error || "Could not moderate review.");
      } else {
        notify("success", `Review marked as ${status}.`);
        setReviews((prev) => prev.map((r) => (r.id === id ? json.review : r)));
      }
    } catch {
      notify("error", "Network error moderating review.");
    }
  };

  const handleDeleteReview = (rev: Review) => {
    onConfirmDelete(
      "Delete Review",
      `Delete review by "${rev.user_name}"?`,
      async () => {
        const res = await fetch(
          `/api/admin/reviews?id=${encodeURIComponent(rev.id)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          notify("error", "Could not delete review.");
        } else {
          notify("success", "Review deleted.");
          setReviews((prev) => prev.filter((r) => r.id !== rev.id));
        }
      }
    );
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Enquiries Inbox &amp; Review Moderation
          </h2>
          <p className="text-xs sm:text-sm text-ink">
            Manage Quote Builder briefs, Contact messages, Quick Support tickets, and community reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="ac-btn-secondary px-4 py-2 text-xs min-h-[40px]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Inbox
        </button>
      </div>

      {/* ENQUIRIES */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-navy">
            Enquiries ({filteredEnquiries.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {SOURCE_FILTERS.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`rounded-full border px-3.5 py-1 text-xs font-semibold capitalize transition ${
                  sourceFilter === src
                    ? "border-royal bg-royal text-paper"
                    : "border-hairline bg-ceramic text-navy hover:bg-mist"
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        </div>

        {loading && enquiries.length === 0 ? (
          <div className="ac-glass p-8 text-center text-sm text-steel">Loading...</div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="ac-glass p-8 text-center text-sm text-steel">
            No enquiries received under this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEnquiries.map((item) => (
              <div key={item.id} className="ac-glass p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-royal-soft px-2.5 py-0.5 text-[11px] font-bold uppercase text-royal">
                        {item.source}
                      </span>
                      <span className="font-display text-base font-bold text-navy">
                        {item.name}
                      </span>
                      <span className="text-xs text-ink">&lt;{item.email}&gt;</span>
                      {item.phone && (
                        <span className="text-xs text-steel">{item.phone}</span>
                      )}
                    </div>
                    <p className="text-xs text-steel">
                      {item.service && (
                        <>
                          Service: <strong className="text-navy">{item.service}</strong>{" "}
                          &middot;{" "}
                        </>
                      )}
                      {item.timeline && (
                        <>
                          Timeline: <strong className="text-navy">{item.timeline}</strong>{" "}
                          &middot;{" "}
                        </>
                      )}
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteEnquiry(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-hairline bg-crimsonTag-soft px-3 py-1 text-xs font-semibold text-crimsonTag hover:bg-crimsonTag hover:text-paper transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>

                {item.subject && (
                  <p className="text-xs font-bold text-navy">{item.subject}</p>
                )}
                <p className="rounded-2xl border border-hairline bg-porcelain p-3.5 text-sm text-ink whitespace-pre-line">
                  {item.message}
                </p>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 items-end">
                  <div className="md:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold text-navy">
                      Status
                    </label>
                    <select
                      value={statusDrafts[item.id] || item.status}
                      onChange={(e) =>
                        setStatusDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value as EnquiryStatus,
                        }))
                      }
                      className="ac-input py-2 text-xs min-h-[38px]"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-7">
                    <label className="mb-1 block text-[11px] font-semibold text-navy">
                      Admin Notes
                    </label>
                    <input
                      type="text"
                      value={noteDrafts[item.id] ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="Follow-up notes..."
                      className="ac-input py-2 text-xs min-h-[38px]"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleSaveEnquiry(item.id)}
                      className="ac-btn-primary w-full justify-center py-2 text-xs min-h-[38px] disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingId === item.id ? "Saving..." : "Update"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REVIEWS */}
      <div className="space-y-4 border-t border-hairline pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-navy">
            Community Reviews ({filteredReviews.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {["All", "Pending", "Approved", "Rejected"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setReviewFilter(st)}
                className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                  reviewFilter === st
                    ? "border-emeraldTag bg-emeraldTag-soft text-emeraldTag"
                    : "border-hairline bg-ceramic text-navy hover:bg-mist"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="ac-glass p-8 text-center text-sm text-steel">
            No reviews found under this status filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredReviews.map((rev) => (
              <div key={rev.id} className="ac-glass p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        rev.status === "Approved"
                          ? "bg-emeraldTag-soft text-emeraldTag"
                          : rev.status === "Rejected"
                            ? "bg-crimsonTag-soft text-crimsonTag"
                            : "bg-royal-soft text-royal"
                      }`}
                    >
                      {rev.status}
                    </span>

                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating
                              ? "fill-emeraldTag text-emeraldTag"
                              : "text-hairline"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-2 font-display text-sm font-bold text-navy">
                    {rev.user_name}{" "}
                    <span className="font-normal text-xs text-steel">
                      on {rev.apk_name || rev.apk_slug}
                    </span>
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-ink">{rev.comment}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                  <div className="flex items-center gap-1.5">
                    {rev.status !== "Approved" && (
                      <button
                        type="button"
                        onClick={() => handleModerateReview(rev.id, "Approved")}
                        className="inline-flex items-center gap-1 rounded-full bg-emeraldTag-soft px-3 py-1 text-xs font-bold text-emeraldTag hover:bg-emeraldTag hover:text-paper transition"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    {rev.status !== "Rejected" && (
                      <button
                        type="button"
                        onClick={() => handleModerateReview(rev.id, "Rejected")}
                        className="inline-flex items-center gap-1 rounded-full border border-hairline bg-porcelain px-3 py-1 text-xs font-semibold text-navy hover:bg-mist transition"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-crimsonTag hover:underline"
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
    </div>
  );
}
