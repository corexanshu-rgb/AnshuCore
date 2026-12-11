import { CSSProperties, useId } from "react";

interface BrandLogoProps {
  size?: number;
  className?: string;
  withBackground?: boolean;
  style?: CSSProperties;
}

/**
 * Official AnshuCore SVG Brand Logo.
 * Preserves exact geometric "A" + sparkle paths and gradient palette,
 * rendered on a warm porcelain ceramic surface (#FAF8F4).
 */
export default function BrandLogo({
  size = 36,
  className = "",
  withBackground = true,
  style = {},
}: BrandLogoProps) {
  const reactId = useId();
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg
      viewBox="0 0 800 800"
      width={size}
      height={size}
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        flexShrink: 0,
        ...style,
      }}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="AnshuCore Logo"
      role="img"
    >
      <defs>
        <linearGradient
          id={`${safeId}-leftLegGrad`}
          x1="220"
          y1="540"
          x2="420"
          y2="200"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#581C87" />
          <stop offset="30%" stopColor="#7C3AED" />
          <stop offset="70%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>

        <linearGradient
          id={`${safeId}-rightLegGrad`}
          x1="380"
          y1="200"
          x2="560"
          y2="540"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="40%" stopColor="#2563EB" />
          <stop offset="80%" stopColor="#0080FF" />
          <stop offset="100%" stopColor="#8FE3EC" />
        </linearGradient>

        <linearGradient
          id={`${safeId}-centerGlowGrad`}
          x1="340"
          y1="340"
          x2="460"
          y2="440"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#8FE3EC" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>

      {withBackground && (
        <rect
          width="800"
          height="800"
          rx="180"
          fill="#FAF8F4"
          stroke="#DCE2EA"
          strokeWidth="22"
        />
      )}

      <g id="logo-mark">
        <path
          d="M 270 515 L 400 245"
          stroke={`url(#${safeId}-leftLegGrad)`}
          strokeWidth="116"
          strokeLinecap="round"
        />
        <path
          d="M 400 245 L 530 515"
          stroke={`url(#${safeId}-rightLegGrad)`}
          strokeWidth="116"
          strokeLinecap="round"
        />
        <path
          d="M 335 435 Q 400 325 465 435 Q 400 395 335 435 Z"
          fill={`url(#${safeId}-centerGlowGrad)`}
          opacity="0.85"
        />
        <path
          d="M 585 215 Q 585 250 620 250 Q 585 250 585 285 Q 585 250 550 250 Q 585 250 585 215 Z"
          fill="#8FE3EC"
        />
      </g>
    </svg>
  );
}

interface BrandWordmarkProps {
  brandName?: string;
  className?: string;
  style?: CSSProperties;
}

export function BrandWordmark({
  brandName = "AnshuCore",
  className = "",
  style = {},
}: BrandWordmarkProps) {
  const trimmed = (brandName || "AnshuCore").trim();
  const splitCore = trimmed.toLowerCase().endsWith("core") && trimmed.length > 4;

  return (
    <span
      className={`font-display font-bold tracking-tight inline-flex items-baseline ${className}`}
      style={style}
    >
      {splitCore ? (
        <>
          <span className="text-navy">{trimmed.slice(0, -4)}</span>
          <span className="text-royal">{trimmed.slice(-4)}</span>
        </>
      ) : (
        <span className="text-navy">{trimmed}</span>
      )}
    </span>
  );
}
