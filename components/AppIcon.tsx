import { useState } from "react";
import Image from "next/image";
import { getAccentStyles, StudioLightIcon } from "@/lib/iconRegistry";
import type { CeramicAccent } from "@/lib/types";

interface AppIconProps {
  name: string;
  iconUrl?: string;
  category?: string;
  size?: "sm" | "md" | "lg";
}

function categoryToAccent(category = ""): CeramicAccent {
  const lower = category.toLowerCase();
  if (lower.includes("edu")) return "green";
  if (lower.includes("prod") || lower.includes("business")) return "pink";
  if (lower.includes("dev") || lower.includes("tool")) return "red";
  return "blue";
}

export default function AppIcon({
  name,
  iconUrl = "",
  category = "",
  size = "md",
}: AppIconProps) {
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const sizeClass =
    size === "lg"
      ? "h-20 w-20 rounded-[22px]"
      : size === "sm"
        ? "h-12 w-12 rounded-2xl"
        : "h-16 w-16 rounded-2xl";

  const pxSize = size === "lg" ? 80 : size === "sm" ? 48 : 64;
  const cleanUrl = (iconUrl || "").trim();

  if (cleanUrl) {
    const isSupaOrLocal =
      cleanUrl.startsWith("/") || cleanUrl.includes(".supabase.co");
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-hairline bg-ceramic shadow-ceramic ${sizeClass}`}
      >
        {isSupaOrLocal ? (
          <Image
            src={cleanUrl}
            alt={`${name} icon`}
            width={pxSize}
            height={pxSize}
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src={cleanUrl}
            alt={`${name} icon`}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    );
  }

  const accent = categoryToAccent(category);
  const accentStyle = getAccentStyles(accent);

  if (!fallbackFailed) {
    return (
      <div
        style={{
          backgroundColor: accentStyle.bg,
          borderColor: accentStyle.border,
        }}
        className={`relative shrink-0 overflow-hidden border p-1.5 shadow-ceramic flex items-center justify-center ${sizeClass}`}
      >
        <Image
          src="/icons-3d/apk-download.webp"
          alt={`${name} APK icon`}
          width={pxSize}
          height={pxSize}
          sizes={`${pxSize}px`}
          onError={() => setFallbackFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <StudioLightIcon
      name="Smartphone"
      accent={accent}
      size={size === "sm" ? "md" : "lg"}
    />
  );
}
