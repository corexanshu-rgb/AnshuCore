import { useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

interface FloatingIconSpec {
  id: string;
  basePath: string;
  positionClass: string;
  yRange: [number, number];
  rotateRange: [number, number];
  floatDuration: number;
  floatDelay: number;
}

const FLOATING_ICONS: FloatingIconSpec[] = [
  {
    id: "glass-code",
    basePath: "/icons-3d/glass-code",
    positionClass: "top-[8%] right-[3%] sm:right-[7%] lg:right-[10%]",
    yRange: [-18, 52],
    rotateRange: [-10, 14],
    floatDuration: 6.2,
    floatDelay: 0,
  },
  {
    id: "web-code",
    basePath: "/icons-3d/web-code",
    positionClass: "top-[24%] left-[2%] sm:left-[5%] lg:left-[8%]",
    yRange: [28, -42],
    rotateRange: [8, -12],
    floatDuration: 6.8,
    floatDelay: 0.4,
  },
  {
    id: "glass-cube",
    basePath: "/icons-3d/glass-cube",
    positionClass: "top-[42%] right-[2%] sm:right-[6%] lg:right-[9%]",
    yRange: [-24, 54],
    rotateRange: [-14, 16],
    floatDuration: 7.2,
    floatDelay: 0.8,
  },
  {
    id: "apk-download",
    basePath: "/icons-3d/apk-download",
    positionClass: "top-[58%] left-[2%] sm:left-[5%] lg:left-[8%]",
    yRange: [26, -46],
    rotateRange: [6, -14],
    floatDuration: 6.5,
    floatDelay: 1.1,
  },
  {
    id: "mainpuri-pin",
    basePath: "/icons-3d/mainpuri-pin",
    positionClass: "top-[74%] right-[3%] sm:right-[6%] lg:right-[9%]",
    yRange: [-20, 44],
    rotateRange: [-12, 10],
    floatDuration: 7.0,
    floatDelay: 0.6,
  },
  {
    id: "support-chat",
    basePath: "/icons-3d/support-chat",
    positionClass: "top-[88%] left-[3%] sm:left-[6%] lg:left-[9%]",
    yRange: [18, -36],
    rotateRange: [10, -10],
    floatDuration: 6.4,
    floatDelay: 0.9,
  },
];

function SmartIconImg({
  basePath,
  className,
}: {
  basePath: string;
  className: string;
}) {
  const [extIndex, setExtIndex] = useState(0);
  const candidates = [`${basePath}.webp`, `${basePath}.png`];
  if (extIndex >= candidates.length) return null;

  return (
    <img
      src={candidates[extIndex]}
      alt=""
      aria-hidden="true"
      draggable={false}
      onError={() => setExtIndex((prev) => prev + 1)}
      className={className}
    />
  );
}

function ScrollFloatingNode({
  spec,
  scrollYProgress,
  prefersReduced,
}: {
  spec: FloatingIconSpec;
  scrollYProgress: MotionValue<number>;
  prefersReduced: boolean;
}) {
  const rawY = useTransform(scrollYProgress, [0, 1], spec.yRange);
  const rawRot = useTransform(scrollYProgress, [0, 1], spec.rotateRange);
  const smoothY = useSpring(rawY, { stiffness: 90, damping: 24, mass: 0.5 });
  const smoothRotate = useSpring(rawRot, { stiffness: 90, damping: 24, mass: 0.5 });

  return (
    <motion.div
      style={
        prefersReduced
          ? undefined
          : { y: smoothY, rotate: smoothRotate }
      }
      className={`absolute ${spec.positionClass} w-14 h-14 md:w-20 md:h-20 select-none`}
    >
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -9, 0] }}
        transition={
          prefersReduced
            ? undefined
            : {
                duration: spec.floatDuration,
                delay: spec.floatDelay,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        className="h-full w-full"
      >
        <SmartIconImg
          basePath={spec.basePath}
          className="h-full w-full object-contain drop-shadow-[0_14px_26px_rgba(23,37,59,0.12)]"
        />
      </motion.div>
    </motion.div>
  );
}

interface ScrollGlassBackdropProps {
  enabled?: boolean;
}

/**
 * Full-page Framer Motion crystal liquid-glass S-curve ribbon + 6 scroll-reactive floating icons.
 * Renders at z-0 across the full document height behind transparent page sections (ZERO Three.js).
 */
export default function ScrollGlassBackdrop({
  enabled = true,
}: ScrollGlassBackdropProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const [ribbonExtIdx, setRibbonExtIdx] = useState(0);
  const ribbonCandidates = [
    "/icons-3d/glass-ribbon.webp",
    "/icons-3d/glass-ribbon.png",
  ];

  const smoothRibbonY = useSpring(
    useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]),
    { stiffness: 70, damping: 26, mass: 0.6 }
  );
  const smoothRibbonScale = useSpring(
    useTransform(scrollYProgress, [0, 1], [1, 1.04]),
    { stiffness: 70, damping: 26, mass: 0.6 }
  );

  if (!enabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Full-Height 1:4 Liquid-Glass S-Curve Ribbon */}
      {ribbonExtIdx < ribbonCandidates.length && (
        <motion.div
          style={
            prefersReduced
              ? { x: "-50%" }
              : {
                  x: "-50%",
                  y: smoothRibbonY,
                  scale: smoothRibbonScale,
                }
          }
          className="absolute top-0 left-1/2 w-[115vw] md:w-[78vw] max-w-[1180px] h-full opacity-90 select-none"
        >
          <img
            src={ribbonCandidates[ribbonExtIdx]}
            alt=""
            aria-hidden="true"
            draggable={false}
            onError={() => setRibbonExtIdx((prev) => prev + 1)}
            className="h-full w-full object-cover object-top"
          />
        </motion.div>
      )}

      {/* 6 Staggered Scroll-Moving 3D Studio Light & Crystal Icons Along Ribbon Curves */}
      {FLOATING_ICONS.map((spec) => (
        <ScrollFloatingNode
          key={spec.id}
          spec={spec}
          scrollYProgress={scrollYProgress}
          prefersReduced={prefersReduced}
        />
      ))}
    </div>
  );
}
