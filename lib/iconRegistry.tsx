import {
  Home,
  Globe,
  Smartphone,
  User,
  Mail,
  MapPin,
  LifeBuoy,
  Layers,
  Code2,
  Cpu,
  Sparkles,
  ShieldCheck,
  Building2,
  BookOpen,
  Zap,
  Terminal,
  Compass,
  Database,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";
import type { CeramicAccent, StudioIconName } from "./types";

const ICON_MAP: Record<StudioIconName, LucideIcon> = {
  Home,
  Globe,
  Smartphone,
  User,
  Mail,
  MapPin,
  LifeBuoy,
  Layers,
  Code2,
  Cpu,
  Sparkles,
  ShieldCheck,
  Building2,
  BookOpen,
  Zap,
  Terminal,
  Compass,
  Database,
  MessageCircle,
};

export const STUDIO_ICON_NAMES = Object.keys(ICON_MAP) as StudioIconName[];

export function getStudioIcon(name?: string): LucideIcon {
  if (name && name in ICON_MAP) {
    return ICON_MAP[name as StudioIconName];
  }
  return Layers;
}

const ACCENT_TILE_STYLES: Record<
  CeramicAccent,
  { bg: string; border: string; icon: string; badgeBg: string; badgeText: string }
> = {
  blue: {
    bg: "#EBF2FE",
    border: "rgba(37, 99, 235, 0.22)",
    icon: "#2563EB",
    badgeBg: "#EBF2FE",
    badgeText: "#1D4ED8",
  },
  green: {
    bg: "#E6F6EC",
    border: "rgba(22, 163, 74, 0.22)",
    icon: "#16A34A",
    badgeBg: "#E6F6EC",
    badgeText: "#15803D",
  },
  pink: {
    bg: "#FCECF3",
    border: "rgba(190, 24, 93, 0.22)",
    icon: "#BE185D",
    badgeBg: "#FCECF3",
    badgeText: "#BE185D",
  },
  red: {
    bg: "#FDECEC",
    border: "rgba(220, 38, 38, 0.22)",
    icon: "#DC2626",
    badgeBg: "#FDECEC",
    badgeText: "#DC2626",
  },
  slate: {
    bg: "#EDF1F7",
    border: "rgba(26, 43, 69, 0.14)",
    icon: "#1A2B45",
    badgeBg: "#EDF1F7",
    badgeText: "#384C68",
  },
};

export function getAccentStyles(accent?: CeramicAccent) {
  return ACCENT_TILE_STYLES[accent || "blue"] || ACCENT_TILE_STYLES.blue;
}

interface StudioLightIconProps {
  name?: StudioIconName | string;
  accent?: CeramicAccent;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Studio Light Icon Tile: crisp dual-tone stroke Lucide icon nested inside a
 * luminous soft-tinted light ceramic-glass tile (zero dark tiles, zero emojis).
 */
export function StudioLightIcon({
  name = "Layers",
  accent = "blue",
  size = "md",
  className = "",
}: StudioLightIconProps) {
  const Icon = getStudioIcon(name);
  const styles = getAccentStyles(accent);

  const dims =
    size === "sm"
      ? "h-9 w-9 rounded-xl"
      : size === "lg"
        ? "h-14 w-14 rounded-2xl"
        : "h-11 w-11 rounded-2xl";

  const iconSize = size === "sm" ? 17 : size === "lg" ? 24 : 20;

  return (
    <span
      style={{
        backgroundColor: styles.bg,
        borderColor: styles.border,
        boxShadow:
          "inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 4px 12px rgba(26, 43, 69, 0.05)",
      }}
      className={`inline-flex shrink-0 items-center justify-center border ${dims} ${className}`}
      aria-hidden="true"
    >
      <Icon size={iconSize} strokeWidth={1.9} style={{ color: styles.icon }} />
    </span>
  );
}
