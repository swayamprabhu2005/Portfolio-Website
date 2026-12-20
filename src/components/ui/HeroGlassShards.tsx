import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import {
  ArrowDown,
  FileDown,
  MapPin,
  Github,
  Linkedin
} from 'lucide-react';
import { ShimmerButton } from '../ui/ShimmerButton';
import { SecurePortrait } from '../ui/SecurePortrait';

interface HeroGlassShardsProps {
  onOpenResumeModal?: () => void;
  scrollToSection: (id: string) => void;
}

interface Point2D {
  x: number;
  y: number;
}

interface LiquidGeometry {
  desktopPath: string;
  mobilePath: string;
  normalizedPath: string;
  centerPctX: number;
  centerPctY: number;
}

/**
 * Convert a closed loop of points into a smooth cubic Bezier SVG path (Catmull-Rom spline).
 */
function pointsToSmoothClosedPath(pts: Point2D[], tension = 0.22, decimals = 1): string {
  const n = pts.length;
  if (n < 3) return '';

  let d = `M ${pts[0].x.toFixed(decimals)},${pts[0].y.toFixed(decimals)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(decimals)},${cp1y.toFixed(decimals)} ${cp2x.toFixed(decimals)},${cp2y.toFixed(decimals)} ${p2.x.toFixed(decimals)},${p2.y.toFixed(decimals)}`;
  }
  return `${d} Z`;
}

/**
 * Generate the organic roaming liquid boundary in desktop, mobile, and normalized (0..1) space.
 */
function buildLiquidGeometry(
  tourPhase: number,
  ripplePhase: number,
  shakeEnergy: number,
  sloshX: number,
  sloshY: number
): LiquidGeometry {
  const numPts = 12;

  const normCx =
    0.5 +
    0.38 * Math.cos(tourPhase) +
    0.08 * Math.sin(tourPhase * 1.7) +
    (sloshX * 2.2) / 1200;
  const normCy =
    0.5 +
    0.36 * Math.sin(tourPhase * 0.82) +
    0.08 * Math.cos(tourPhase * 1.45) +
    (sloshY * 1.8) / 620;

  const baseRx = 0.44 + 0.08 * Math.sin(tourPhase * 0.63);
  const baseRy = 0.46 + 0.09 * Math.cos(tourPhase * 0.71);
  const rippleAmp = 0.045 + shakeEnergy * 0.14;

  const normPts: Point2D[] = [];
  const desktopPts: Point2D[] = [];
  const mobilePts: Point2D[] = [];

  for (let i = 0; i < numPts; i++) {
    const theta = (i / numPts) * Math.PI * 2;
    const organicStretch =
      1 +
      0.16 * Math.cos(2 * theta - tourPhase * 0.9) +
      0.11 * Math.sin(3 * theta + tourPhase * 0.65) +
      rippleAmp * Math.sin(4 * theta - ripplePhase) +
      rippleAmp * 0.6 * Math.cos(2 * theta + ripplePhase * 1.35);

    const nx = normCx + baseRx * organicStretch * Math.cos(theta);
    const ny = normCy + baseRy * organicStretch * Math.sin(theta);

    normPts.push({ x: nx, y: ny });
    desktopPts.push({ x: nx * 1200, y: ny * 620 });
    mobilePts.push({ x: nx * 700, y: ny * 900 });
  }

  return {
    desktopPath: pointsToSmoothClosedPath(desktopPts, 0.22, 1),
    mobilePath: pointsToSmoothClosedPath(mobilePts, 0.22, 1),
    normalizedPath: pointsToSmoothClosedPath(normPts, 0.22, 4),
    centerPctX: Math.max(0, Math.min(100, normCx * 100)),
    centerPctY: Math.max(0, Math.min(100, normCy * 100)),
  };
}

const INITIAL_GEOMETRY = buildLiquidGeometry(0.4, 0, 0, 0, 0);

interface HeroTextBlockProps {
  /** Keeps CTA button spacing identical on the magnified overlay without duplicating interactive controls */
  showSpacerForButtons?: boolean;
}

const HeroTextBlock: React.FC<HeroTextBlockProps> = ({ showSpacerForButtons = false }) => (
  <>
    {/* Upper Region */}
    <div className="space-y-4">
      <div className="space-y-3">
        <div>
          <span className="inline-flex items-center font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] px-3.5 py-1.5 rounded-full bg-[#07142C]/75 border border-[#00D2FF]/55 text-[#5CE1FF] shadow-[0_0_16px_rgba(0,210,255,0.28)]">
            COMPUTER ENGINEER
          </span>
        </div>
        <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.08em] text-slate-200/90 leading-relaxed">
          FULL STACK DEVELOPER <span className="text-[#00D2FF]/80 mx-1">•</span>{' '}
          SOFTWARE DEVELOPER <span className="text-[#00D2FF]/80 mx-1">•</span>{' '}
          AI APPLICATION DEVELOPER
        </p>
      </div>

      <div className="space-y-3 pt-1">
        <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-[3.5rem] tracking-tight text-white leading-[1.05] max-w-lg drop-shadow-[0_2px_14px_rgba(0,0,0,0.35)]">
          Swayam Kiran Prabhu
        </h1>
        <p className="font-display text-lg sm:text-xl lg:text-[1.35rem] text-slate-100 font-semibold tracking-tight leading-snug max-w-xl">
          Computer Engineer building software, AI &amp; intelligent systems.
        </p>
      </div>
    </div>

    {/* Lower Region */}
    <div className="pt-8 md:pt-12 space-y-5">
      <p className="text-slate-200/90 text-sm sm:text-base font-sans leading-relaxed max-w-xl">
        Undergraduate engineer at Padre Conceicao College of Engineering learning through building real systems — from full-stack web architectures and deep learning models to agentic LLM workflows.
      </p>

      {/* Button row space (kept steady & unmagnified in the interactive layer) */}
      {showSpacerForButtons && (
        <div className="h-[46px] pt-1" aria-hidden="true" />
      )}

      {/* Footer Location Line */}
      <div className="pt-3.5 border-t border-white/15 flex items-center gap-2 font-mono text-xs text-slate-300/90">
        <MapPin className="w-3.5 h-3.5 text-slate-300/80 shrink-0" />
        <span>Goa, India</span>
      </div>
    </div>
  </>
);

export const HeroGlassShards: React.FC<HeroGlassShardsProps> = ({
  onOpenResumeModal,
  scrollToSection,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const desktopPathsRef = useRef<(SVGPathElement | null)[]>([]);
  const mobilePathsRef = useRef<(SVGPathElement | null)[]>([]);
  const insideClipPathRef = useRef<SVGPathElement | null>(null);
  const outsideClipPathRef = useRef<SVGPathElement | null>(null);
  const magnifiedScaleRef = useRef<HTMLDivElement | null>(null);
  const displacementRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const driftX = useSpring(rawX, { stiffness: 90, damping: 24, mass: 0.8 });
  const driftY = useSpring(rawY, { stiffness: 90, damping: 24, mass: 0.8 });

  useEffect(() => {
    if (shouldReduceMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    let tourPhase = 0.4;
    let ripplePhase = 0;
    let shakeEnergy = 0;
    let targetShake = 0;
    let sloshTargetX = 0;
    let sloshTargetY = 0;
    let sloshX = 0;
    let sloshY = 0;

    let gravX = 0;
    let gravY = 0;
    let gravZ = 0;
    let hasGravityBaseline = false;

    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      const acc = e.acceleration;
      let ax = 0;
      let ay = 0;
      let az = 0;

      if (acc && acc.x !== null && acc.y !== null && acc.z !== null) {
        ax = acc.x;
        ay = acc.y;
        az = acc.z;
      } else if (e.accelerationIncludingGravity) {
        const g = e.accelerationIncludingGravity;
        const gx = g.x ?? 0;
        const gy = g.y ?? 0;
        const gz = g.z ?? 0;
        if (!hasGravityBaseline) {
          gravX = gx;
          gravY = gy;
          gravZ = gz;
          hasGravityBaseline = true;
        } else {
          const alpha = 0.85;
          gravX = alpha * gravX + (1 - alpha) * gx;
          gravY = alpha * gravY + (1 - alpha) * gy;
          gravZ = alpha * gravZ + (1 - alpha) * gz;
        }
        ax = gx - gravX;
        ay = gy - gravY;
        az = gz - gravZ;
      }

      const magnitude = Math.hypot(ax, ay, az);
      if (magnitude > 1.2) {
        const normalized = Math.min(1, (magnitude - 1.2) / 14.5);
        if (normalized > targetShake) {
          targetShake = normalized;
        }
        sloshTargetX = Math.max(-28, Math.min(28, ax * 1.8));
        sloshTargetY = Math.max(-22, Math.min(22, ay * 1.5));
      }
    };

    const attachMotionListener = () => {
      window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
    };

    const DeviceMotionCtor = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    } | undefined;

    let permissionRequested = false;
    const handleFirstInteraction = () => {
      if (permissionRequested || !DeviceMotionCtor?.requestPermission) return;
      permissionRequested = true;
      DeviceMotionCtor.requestPermission()
        .then((state) => {
          if (state === 'granted') attachMotionListener();
        })
        .catch(() => {
          // Permission denied or unsupported; natural slow boundary movement continues
        });
    };

    if (DeviceMotionCtor && typeof DeviceMotionCtor.requestPermission === 'function') {
      window.addEventListener('pointerdown', handleFirstInteraction, { once: true, passive: true });
    } else if (typeof window.DeviceMotionEvent !== 'undefined') {
      attachMotionListener();
    }

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (targetShake > shakeEnergy) {
        shakeEnergy += (targetShake - shakeEnergy) * Math.min(1, dt * 12);
      } else {
        shakeEnergy += (targetShake - shakeEnergy) * Math.min(1, dt * 2.0);
      }
      targetShake *= Math.pow(0.18, dt);
      sloshX += (sloshTargetX - sloshX) * Math.min(1, dt * 7);
      sloshY += (sloshTargetY - sloshY) * Math.min(1, dt * 7);
      sloshTargetX *= Math.pow(0.12, dt);
      sloshTargetY *= Math.pow(0.12, dt);

      tourPhase += dt * (0.14 + shakeEnergy * 1.15);
      ripplePhase += dt * (0.75 + shakeEnergy * 5.4);

      const geom = buildLiquidGeometry(tourPhase, ripplePhase, shakeEnergy, sloshX, sloshY);

      for (const pathEl of desktopPathsRef.current) {
        if (pathEl) pathEl.setAttribute('d', geom.desktopPath);
      }
      for (const pathEl of mobilePathsRef.current) {
        if (pathEl) pathEl.setAttribute('d', geom.mobilePath);
      }
      if (insideClipPathRef.current) {
        insideClipPathRef.current.setAttribute('d', geom.normalizedPath);
      }
      if (outsideClipPathRef.current) {
        outsideClipPathRef.current.setAttribute(
          'd',
          `M 0,0 L 1,0 L 1,1 L 0,1 Z ${geom.normalizedPath}`
        );
      }
      if (magnifiedScaleRef.current) {
        magnifiedScaleRef.current.style.transformOrigin = `${geom.centerPctX.toFixed(1)}% ${geom.centerPctY.toFixed(1)}%`;
      }
      if (displacementRef.current) {
        const scale = 14 + Math.sin(ripplePhase * 0.7) * 2.5 + shakeEnergy * 20;
        displacementRef.current.setAttribute('scale', scale.toFixed(1));
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('devicemotion', handleDeviceMotion);
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };
  }, [shouldReduceMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    rawX.set(nx * 6);
    rawY.set(ny * 4);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-6xl mx-auto rounded-[28px] sm:rounded-[32px] overflow-hidden border border-white/25 water-glass-pane shadow-[0_24px_70px_rgba(0,0,0,0.5),inset_0_1.5px_1px_rgba(255,255,255,0.45),inset_0_-1.5px_2px_rgba(255,255,255,0.12),inset_1.5px_0_2px_rgba(255,255,255,0.2),inset_-1.5px_0_2px_rgba(0,210,255,0.18)]"
    >
      {/* Hidden SVG Filter & Normalized ClipPaths for Text-Only Lens Magnification */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute pointer-events-none"
      >
        <defs>
          <filter
            id="water-meniscus-refraction"
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.006 0.011"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="14" result="smoothNoise" />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="smoothNoise"
              scale="16"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <clipPath id="liquidInsideClip" clipPathUnits="objectBoundingBox">
            <path ref={insideClipPathRef} d={INITIAL_GEOMETRY.normalizedPath} />
          </clipPath>

          <clipPath id="liquidOutsideClip" clipPathUnits="objectBoundingBox">
            <path
              ref={outsideClipPathRef}
              clipRule="evenodd"
              d={`M 0,0 L 1,0 L 1,1 L 0,1 Z ${INITIAL_GEOMETRY.normalizedPath}`}
            />
          </clipPath>
        </defs>
      </svg>

      {/* Optical Refraction Band (behind content so text stays razor-sharp) */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { x: driftX, y: driftY }}
        className="hidden md:block absolute inset-y-0 -inset-x-4 pointer-events-none water-refraction-layer opacity-75"
      />

      {/* Subtle Glass Surface Specular Sheen */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.11] via-transparent to-[#00D2FF]/[0.07]"
      />

      {/* Inner Bezel Rim Highlight */}
      <div
        aria-hidden="true"
        className="absolute inset-[1px] rounded-[27px] sm:rounded-[31px] pointer-events-none border border-white/10"
      />

      {/* Full-Frame Roaming Liquid Sheet (Desktop) */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 1200 620"
        preserveAspectRatio="none"
        style={shouldReduceMotion ? undefined : { x: driftX, y: driftY }}
        className="hidden md:block absolute inset-0 w-full h-full pointer-events-none z-10"
      >
        <defs>
          <linearGradient id="meniscusSpecular" x1="0%" y1="65%" x2="72%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
            <stop offset="38%" stopColor="rgba(186,230,253,0.55)" />
            <stop offset="70%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.5)" />
          </linearGradient>
          <radialGradient id="liquidBodySheen" cx="45%" cy="45%" r="68%">
            <stop offset="0%" stopColor="rgba(224,242,254,0.035)" />
            <stop offset="65%" stopColor="rgba(125,211,252,0.06)" />
            <stop offset="100%" stopColor="rgba(0,210,255,0.11)" />
          </radialGradient>
          <filter id="meniscusGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          <filter id="maskFeather" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="44" />
          </filter>
          <mask id="desktopTextSafeMask" maskUnits="userSpaceOnUse">
            <rect x="0" y="0" width="1200" height="620" fill="white" />
            <rect
              x="45"
              y="55"
              width="585"
              height="500"
              rx="56"
              fill="#363636"
              filter="url(#maskFeather)"
            />
          </mask>
        </defs>

        <path
          ref={(el) => { desktopPathsRef.current[0] = el; }}
          d={INITIAL_GEOMETRY.desktopPath}
          fill="url(#liquidBodySheen)"
        />

        <g mask="url(#desktopTextSafeMask)">
          <path
            ref={(el) => { desktopPathsRef.current[1] = el; }}
            d={INITIAL_GEOMETRY.desktopPath}
            transform="translate(1.5, 2.5)"
            fill="none"
            stroke="rgba(3, 8, 22, 0.45)"
            strokeWidth="4.5"
            strokeLinecap="round"
            filter="url(#meniscusGlow)"
          />
          <path
            ref={(el) => { desktopPathsRef.current[2] = el; }}
            d={INITIAL_GEOMETRY.desktopPath}
            fill="none"
            stroke="rgba(165, 243, 252, 0.24)"
            strokeWidth="6"
            strokeLinecap="round"
            filter="url(#meniscusGlow)"
          />
          <path
            ref={(el) => { desktopPathsRef.current[3] = el; }}
            d={INITIAL_GEOMETRY.desktopPath}
            fill="none"
            stroke="url(#meniscusSpecular)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            ref={(el) => { desktopPathsRef.current[4] = el; }}
            d={INITIAL_GEOMETRY.desktopPath}
            transform="translate(-1.5, -2.5)"
            fill="none"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="0.75"
            strokeLinecap="round"
          />
        </g>
      </motion.svg>

      {/* Full-Frame Roaming Liquid Sheet (Mobile) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 700 900"
        preserveAspectRatio="none"
        className="md:hidden absolute inset-0 w-full h-full pointer-events-none z-10"
      >
        <defs>
          <filter id="mobileMaskFeather" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="36" />
          </filter>
          <mask id="mobileTextSafeMask" maskUnits="userSpaceOnUse">
            <rect x="0" y="0" width="700" height="900" fill="white" />
            <rect
              x="30"
              y="40"
              width="640"
              height="440"
              rx="48"
              fill="#3A3A3A"
              filter="url(#mobileMaskFeather)"
            />
          </mask>
        </defs>
        <path
          ref={(el) => { mobilePathsRef.current[0] = el; }}
          d={INITIAL_GEOMETRY.mobilePath}
          fill="rgba(125, 211, 252, 0.06)"
        />
        <g mask="url(#mobileTextSafeMask)">
          <path
            ref={(el) => { mobilePathsRef.current[1] = el; }}
            d={INITIAL_GEOMETRY.mobilePath}
            transform="translate(1, 2)"
            fill="none"
            stroke="rgba(3, 8, 22, 0.45)"
            strokeWidth="4"
          />
          <path
            ref={(el) => { mobilePathsRef.current[2] = el; }}
            d={INITIAL_GEOMETRY.mobilePath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.72)"
            strokeWidth="1.6"
          />
        </g>
      </svg>

      {/* LAYER 1: Base 1x Text (clipped outside the liquid bubble so there is zero double-vision) */}
      <div
        style={shouldReduceMotion ? undefined : { clipPath: 'url(#liquidOutsideClip)' }}
        className="relative z-20 w-full grid grid-cols-1 md:grid-cols-12 min-h-[540px] lg:min-h-[580px] pointer-events-none"
      >
        <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
          <HeroTextBlock showSpacerForButtons />
        </div>
        <div
          aria-hidden="true"
          className="md:col-span-5 relative flex items-center justify-center p-6 sm:p-8 lg:p-10 opacity-0 pointer-events-none"
        >
          <div className="w-full max-w-[330px] aspect-[4/5]" />
        </div>
      </div>

      {/* LAYER 2: Magnified 1.055x Text (clipped strictly inside the liquid bubble; portrait excluded) */}
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          style={{ clipPath: 'url(#liquidInsideClip)' }}
          className="absolute inset-0 z-20 w-full grid grid-cols-1 md:grid-cols-12 min-h-[540px] lg:min-h-[580px] pointer-events-none select-none"
        >
          <div
            ref={magnifiedScaleRef}
            style={{
              transform: 'scale(1.055)',
              transformOrigin: `${INITIAL_GEOMETRY.centerPctX}% ${INITIAL_GEOMETRY.centerPctY}%`,
            }}
            className="md:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-12"
          >
            <HeroTextBlock showSpacerForButtons />
          </div>
          <div className="md:col-span-5" />
        </div>
      )}

      {/* LAYER 3: Interactive CTAs & Unmagnified Portrait */}
      <div className="absolute inset-0 z-30 w-full grid grid-cols-1 md:grid-cols-12 min-h-[540px] lg:min-h-[580px] pointer-events-none">
        <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
          {/* Invisible spacer matching upper region */}
          <div className="opacity-0 pointer-events-none" aria-hidden="true">
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="h-[28px]" />
                <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.08em] leading-relaxed">
                  FULL STACK DEVELOPER • SOFTWARE DEVELOPER • AI APPLICATION DEVELOPER
                </p>
              </div>
              <div className="space-y-3 pt-1">
                <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-[3.5rem] tracking-tight leading-[1.05] max-w-lg">
                  Swayam Kiran Prabhu
                </h1>
                <p className="font-display text-lg sm:text-xl lg:text-[1.35rem] font-semibold tracking-tight leading-snug max-w-xl">
                  Computer Engineer building software, AI &amp; intelligent systems.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive CTA Row positioned identically above location footer */}
          <div className="pt-8 md:pt-12 space-y-5">
            <p
              className="opacity-0 pointer-events-none text-sm sm:text-base font-sans leading-relaxed max-w-xl"
              aria-hidden="true"
            >
              Undergraduate engineer at Padre Conceicao College of Engineering learning through building real systems — from full-stack web architectures and deep learning models to agentic LLM workflows.
            </p>

            <div className="flex items-center gap-3 sm:gap-3.5 flex-wrap pt-1 pointer-events-auto">
              <ShimmerButton
                onClick={() => scrollToSection('work')}
                variant="primary"
                size="md"
                icon={<ArrowDown className="w-4 h-4" />}
              >
                View Projects
              </ShimmerButton>

              <button
                type="button"
                onClick={onOpenResumeModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A132B]/75 hover:bg-[#122046]/90 text-white border border-white/25 hover:border-[#00D2FF]/55 shadow-sm hover:shadow-md text-xs sm:text-sm font-semibold transition-colors duration-200 focus-editorial cursor-pointer"
              >
                <FileDown className="w-4 h-4 text-[#00D2FF]" />
                <span>Download Resume</span>
              </button>

              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/swayamprabhu2005"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-[#0A132B]/75 hover:bg-[#122046]/90 border border-white/25 hover:border-[#00D2FF]/55 text-slate-200 hover:text-white shadow-sm transition-colors duration-200 focus-editorial"
                  title="GitHub Profile"
                  aria-label="GitHub Profile"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href="https://www.linkedin.com/in/swayam-prabhu-b1490a287/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-[#0A132B]/75 hover:bg-[#122046]/90 border border-white/25 hover:border-[#00D2FF]/55 text-slate-200 hover:text-white shadow-sm transition-colors duration-200 focus-editorial"
                  title="LinkedIn Profile"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="pt-3.5 border-t border-transparent flex items-center gap-2 font-mono text-xs opacity-0 pointer-events-none" aria-hidden="true">
              <span>Goa, India</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Rounded Portrait Card (Never Magnified) */}
        <div className="md:col-span-5 relative flex items-center justify-center p-6 sm:p-8 lg:p-10 pointer-events-auto">
          <div className="relative w-full max-w-[330px] aspect-[4/5] rounded-2xl overflow-hidden border border-white/25 bg-[#050B1A]/80 shadow-[0_20px_55px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.35)]">
            <SecurePortrait
              src={`${import.meta.env.BASE_URL}swayam.jpeg`}
              alt="Swayam Kiran Prabhu"
              className="w-full h-full filter contrast-[1.03] transition-transform duration-700 hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl pointer-events-none shadow-[inset_0_1px_2px_rgba(255,255,255,0.35),inset_0_-2px_6px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
