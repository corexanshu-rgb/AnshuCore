import { useEffect, useState } from "react";
import Image from "next/image";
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
  src: string;
  positionClass: string;
  yRangeDesktop: [number, number];
  yRangeMobile: [number, number];
  rotateRange: [number, number];
}

const FLOATING_CRYSTAL_ICONS: FloatingIconSpec[] = [
  {
    id: "glass-code",
    src: "/icons-3d/glass-code.webp",
    positionClass: "top-[10%] right-[3%] sm:right-[6%] lg:right-[9%]",
    yRangeDesktop: [-24, 46],
    yRangeMobile: [-10, 20],
    rotateRange: [-10, 12],
  },
  {
    id: "glass-cube",
    src: "/icons-3d/glass-cube.webp",
    positionClass: "top-[28%] left-[2%] sm:left-[5%] lg:left-[8%]",
    yRangeDesktop: [24, -44],
    yRangeMobile: [10, -18],
    rotateRange: [8, -12],
  },
  {
    id: "glass-phone",
    src: "/icons-3d/glass-phone.webp",
    positionClass: "top-[48%] right-[2%] sm:right-[6%] lg:right-[9%]",
    yRangeDesktop: [-22, 42],
    yRangeMobile: [-10, 18],
    rotateRange: [-12, 10],
  },
  {
    id: "glass-pin",
    src: "/icons-3d/glass-pin.webp",
    positionClass: "top-[68%] left-[2%] sm:left-[5%] lg:left-[8%]",
    yRangeDesktop: [22, -38],
    yRangeMobile: [10, -16],
    rotateRange: [6, -12],
  },
  {
    id: "glass-headset",
    src: "/icons-3d/glass-headset.webp",
    positionClass: "top-[84%] right-[3%] sm:right-[6%] lg:right-[9%]",
    yRangeDesktop: [-18, 34],
    yRangeMobile: [-8, 14],
    rotateRange: [-10, 10],
  },
];

function FloatingCrystalNode({
  spec,
  smoothProgress,
  isMobile,
  prefersReduced,
}: {
  spec: FloatingIconSpec;
  smoothProgress: MotionValue<number>;
  isMobile: boolean;
  prefersReduced: boolean;
}) {
  const y = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? spec.yRangeMobile : spec.yRangeDesktop
  );
  const rotate = useTransform(smoothProgress, [0, 1], spec.rotateRange);

  return (
    <motion.div
      style={prefersReduced ? undefined : { y, rotate }}
      className={`absolute ${spec.positionClass} w-14 h-14 md:w-20 md:h-20 select-none will-change-transform`}
    >
      <Image
        src={spec.src}
        alt=""
        aria-hidden="true"
        width={96}
        height={96}
        sizes="96px"
        draggable={false}
        className="h-full w-full object-contain"
      />
    </motion.div>
  );
}

interface ScrollGlassBackdropProps {
  enabled?: boolean;
}

/**
 * Full-page 60fps crystal liquid-glass S-curve ribbon + 5 GPU-only scroll-parallax crystal icons.
 * Uses a SINGLE shared useScroll() + useSpring() subscription with natural 1:4 ribbon proportions.
 */
export default function ScrollGlassBackdrop({
  enabled = true,
}: ScrollGlassBackdropProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });

  const ribbonPrimaryY = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? [-18, 22] : [-36, 48]
  );
  const ribbonSecondaryY = useTransform(
    smoothProgress,
    [0, 1],
    isMobile ? [14, -20] : [28, -44]
  );

  if (!enabled) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Sweep 1: Natural 1:4 ratio Liquid-Glass Ribbon flowing Hero -> Selected Work */}
      <motion.div
        style={prefersReduced ? undefined : { y: ribbonPrimaryY }}
        className="absolute top-[-2%] inset-x-0 flex justify-center will-change-transform select-none"
      >
        <div className="w-[92vw] sm:w-[68vw] max-w-[820px]">
          <Image
            src="/icons-3d/glass-ribbon.webp"
            alt=""
            aria-hidden="true"
            width={900}
            height={3600}
            sizes="(max-width: 640px) 92vw, 820px"
            priority
            draggable={false}
            className="w-full h-auto object-contain opacity-90"
          />
        </div>
      </motion.div>

      {/* Sweep 2: Mirrored & offset 1:4 Liquid-Glass Ribbon flowing APK Vault -> Quote Builder */}
      <motion.div
        style={prefersReduced ? undefined : { y: ribbonSecondaryY }}
        className="absolute top-[46%] inset-x-0 flex justify-center will-change-transform select-none"
      >
        <div className="w-[92vw] sm:w-[68vw] max-w-[820px] -scale-x-100">
          <Image
            src="/icons-3d/glass-ribbon.webp"
            alt=""
            aria-hidden="true"
            width={900}
            height={3600}
            sizes="(max-width: 640px) 92vw, 820px"
            draggable={false}
            className="w-full h-auto object-contain opacity-85"
          />
        </div>
      </motion.div>

      {/* 5 Floating Crystal Glass Icons Along Ribbon S-Curves (Single Shared Spring, Zero Drop-Shadow Filters) */}
      {FLOATING_CRYSTAL_ICONS.map((spec) => (
        <FloatingCrystalNode
          key={spec.id}
          spec={spec}
          smoothProgress={smoothProgress}
          isMobile={isMobile}
          prefersReduced={prefersReduced}
        />
      ))}
    </div>
  );
}
