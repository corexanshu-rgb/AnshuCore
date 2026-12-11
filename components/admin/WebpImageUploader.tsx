import { useRef, useState, type ChangeEvent } from "react";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import type { NotifyFn } from "@/components/admin/adminTypes";

interface WebpImageUploaderProps {
  label: string;
  value: string;
  folder: "websites" | "apks" | "seo";
  onChange: (nextUrl: string) => void;
  notify: NotifyFn;
  helperText?: string;
}

async function convertFileToCompressedWebp(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image."));
      el.src = objectUrl;
    });

    const maxWidth = 1600;
    const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * ratio));
    const height = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable.");
    }
    ctx.drawImage(img, 0, 0, width, height);

    const webpDataUrl = canvas.toDataURL("image/webp", 0.86);
    if (!webpDataUrl.startsWith("data:image/webp")) {
      throw new Error("Browser WebP conversion unsupported.");
    }
    return webpDataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function WebpImageUploader({
  label,
  value,
  folder,
  onChange,
  notify,
  helperText = "Auto-converts to WebP (<=1600px)",
}: WebpImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      notify("error", "Please select a PNG, JPEG, or WebP file.");
      return;
    }

    setUploading(true);
    try {
      const webpDataUrl = await convertFileToCompressedWebp(file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: "image/webp",
          base64Data: webpDataUrl,
          folder,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) {
        notify("error", json.error || "Upload failed. Check Supabase Storage setup.");
      } else {
        onChange(json.url);
        notify("success", "Converted to WebP & uploaded to Supabase Storage.");
      }
    } catch (err) {
      notify(
        "error",
        err instanceof Error ? err.message : "Failed converting/uploading WebP image."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-navy">{label}</label>
        <span className="text-[11px] text-steel">{helperText}</span>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-hairline bg-porcelain flex items-center justify-center">
          {value ? (
            <img src={value} alt={label} className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-5 w-5 text-steel" />
          )}
        </div>

        <div className="flex-1 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://...supabase.co/storage/v1/object/public/..."
            className="ac-input text-xs flex-1"
          />

          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="ac-btn-secondary px-3.5 py-2 text-xs min-h-[40px]"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  Upload WebP
                </>
              )}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                aria-label={`Clear ${label}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-ceramic text-steel hover:text-crimsonTag"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
