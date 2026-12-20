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

const MENISCUS_PATH_DESKTOP =
  'M -10,392 C 135,396 175,332 285,340 C 398,348 424,382 522,340 C 606,304 668,334 712,268 C 750,210 698,118 746,48 C 764,22 778,8 786,-8';

const MENISCUS_PATH_MOBILE =
  'M -10,24 C 120,44 220,6 340,28 C 460,48 580,10 710,26';

/** Build an organic travelling-wave desktop meniscus path for the current phase & shake state. */
function buildDesktopMeniscusPath(phase: number, ampY: number, ampX: number, sloshX: number): string {
  const wave = (idx: number) =>
    ampY * (Math.sin(phase - idx * 0.68) + 0.42 * Math.cos(phase * 1.37 + idx * 0.95));
  const sway = (idx: number) =>
    ampX * Math.sin(phase * 0.85 + idx * 0.75) + sloshX;

  const y0 = (392 + wave(0)).toFixed(1);
  const y1 = (396 + wave(1)).toFixed(1);
  const y2 = (332 + wave(2)).toFixed(1);
  const y3 = (340 + wave(3)).toFixed(1);
  const y4 = (348 + wave(4)).toFixed(1);
  const y5 = (382 + wave(5)).toFixed(1);
  const y6 = (340 + wave(6)).toFixed(1);
  const y7 = (304 + wave(7)).toFixed(1);
  const y8 = (334 + wave(8)).toFixed(1);
  const x9 = (712 + sway(1)).toFixed(1);
  const y9 = (268 + wave(9) * 0.75).toFixed(1);
  const x10 = (750 + sway(2) * 0.85).toFixed(1);
  const y10 = (210 + wave(10) * 0.6).toFixed(1);
  const x11 = (698 + sway(3) * 0.7).toFixed(1);
  const y11 = (118 + wave(11) * 0.5).toFixed(1);
  const x12 = (746 + sway(4) * 0.5).toFixed(1);
  const y12 = (48 + wave(12) * 0.35).toFixed(1);
  const x13 = (764 + sway(5) * 0.35).toFixed(1);
  const x14 = (778 + sway(6) * 0.2).toFixed(1);
  const x15 = (786 + sway(7) * 0.1).toFixed(1);

  return `M -10,${y0} C 135,${y1} 175,${y2} 285,${y3} C 398,${y4} 424,${y5} 522,${y6} C 606,${y7} 668,${y8} ${x9},${y9} C ${x10},${y10} ${x11},${y11} ${x12},${y12} C ${x13},22 ${x14},8 ${x15},-8`;
}

/** Build an organic travelling-wave mobile meniscus path for the current phase & shake state. */
function buildMobileMeniscusPath(phase: number, ampY: number): string {
  const mAmp = ampY * 0.85;
  const wave = (idx: number) =>
    mAmp * (Math.sin(phase - idx * 0.85) + 0.35 * Math.cos(phase * 1.3 + idx));

  const y0 = (24 + wave(0) * 0.5).toFixed(1);
  const y1 = (44 + wave(1)).toFixed(1);
  const y2 = (6 + wave(2)).toFixed(1);
  const y3 = (28 + wave(3)).toFixed(1);
  const y4 = (48 + wave(4)).toFixed(1);
  const y5 = (10 + wave(5)).toFixed(1);
  const y6 = (26 + wave(6) * 0.5).toFixed(1);

  return `M -10,${y0} C 120,${y1} 220,${y2} 340,${y3} C 460,${y4} 580,${y5} 710,${y6}`;
}

export const HeroGlassShards: React.FC<HeroGlassShardsProps> = ({
  onOpenResumeModal,
  scrollToSection,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const desktopPathsRef = useRef<(SVGPathElement | null)[]>([]);
  const mobilePathsRef = useRef<(SVGPathElement | null)[]>([]);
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
    let phase = 0;
    let shakeEnergy = 0;
    let targetShake = 0;
    let sloshTargetX = 0;
    let sloshX = 0;

    // Low-pass gravity baseline for devices that only report accelerationIncludingGravity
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
      // Ignore tiny sensor noise (< 1.2 m/s^2); scale up to 1.0 for vigorous shakes (~16 m/s^2)
      if (magnitude > 1.2) {
        const normalized = Math.min(1, (magnitude - 1.2) / 14.5);
        if (normalized > targetShake) {
          targetShake = normalized;
        }
        sloshTargetX = Math.max(-18, Math.min(18, ax * 1.4));
      }
    };

    const attachMotionListener = () => {
      window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
    };

    // Android Chrome & most browsers allow devicemotion immediately; iOS 13+ requires a gesture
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
          // Permission denied or unsupported; natural slow wave continues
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

      // Fast attack when shaken, smooth natural damping back to calm baseline
      if (targetShake > shakeEnergy) {
        shakeEnergy += (targetShake - shakeEnergy) * Math.min(1, dt * 12);
      } else {
        shakeEnergy += (targetShake - shakeEnergy) * Math.min(1, dt * 2.2);
      }
      targetShake *= Math.pow(0.18, dt);
      sloshX += (sloshTargetX - sloshX) * Math.min(1, dt * 8);
      sloshTargetX *= Math.pow(0.12, dt);

      // Slow natural pace at rest / on laptop (0.9 rad/s); faster when shaken on phone (up to ~5.9 rad/s)
      const speed = 0.9 + shakeEnergy * 5.0;
      phase += dt * speed;

      const ampY = 5.5 + shakeEnergy * 16.5;
      const ampX = 3.5 + shakeEnergy * 13.5;

      const desktopPath = buildDesktopMeniscusPath(phase, ampY, ampX, sloshX);
      for (const pathEl of desktopPathsRef.current) {
        if (pathEl) pathEl.setAttribute('d', desktopPath);
      }

      const mobilePath = buildMobileMeniscusPath(phase, ampY);
      for (const pathEl of mobilePathsRef.current) {
        if (pathEl) pathEl.setAttribute('d', mobilePath);
      }

      if (displacementRef.current) {
        const scale = 14 + Math.sin(phase * 0.7) * 2.5 + shakeEnergy * 18;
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
      {/* Hidden SVG Filter for Optical Trapped-Water Refraction (Chromium) */}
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

      {/* Single Continuous Organic Meniscus / Water-Flow Line (Desktop) */}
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
          <filter id="meniscusGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        {/* Depth / Refraction Shadow under Meniscus */}
        <path
          ref={(el) => { desktopPathsRef.current[0] = el; }}
          d={MENISCUS_PATH_DESKTOP}
          transform="translate(1.5, 2.5)"
          fill="none"
          stroke="rgba(3, 8, 22, 0.45)"
          strokeWidth="4.5"
          strokeLinecap="round"
          filter="url(#meniscusGlow)"
        />

        {/* Soft Cyan Water-Lens Halo */}
        <path
          ref={(el) => { desktopPathsRef.current[1] = el; }}
          d={MENISCUS_PATH_DESKTOP}
          fill="none"
          stroke="rgba(165, 243, 252, 0.22)"
          strokeWidth="6"
          strokeLinecap="round"
          filter="url(#meniscusGlow)"
        />

        {/* Crisp Specular Rim Highlight */}
        <path
          ref={(el) => { desktopPathsRef.current[2] = el; }}
          d={MENISCUS_PATH_DESKTOP}
          fill="none"
          stroke="url(#meniscusSpecular)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Subtle Secondary Double-Pane Glass Edge */}
        <path
          ref={(el) => { desktopPathsRef.current[3] = el; }}
          d={MENISCUS_PATH_DESKTOP}
          transform="translate(-1.5, -2.5)"
          fill="none"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
      </motion.svg>

      {/* Main Content Grid */}
      <div className="relative z-20 w-full grid grid-cols-1 md:grid-cols-12 min-h-[540px] lg:min-h-[580px]">
        {/* LEFT COLUMN: Identity, Tagline, Bio, CTAs & Location */}
        <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
          {/* Upper Region (Above Meniscus) */}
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

          {/* Mobile Meniscus Divider */}
          <div className="md:hidden my-5 -mx-2" aria-hidden="true">
            <svg viewBox="0 0 700 48" preserveAspectRatio="none" className="w-full h-7 overflow-visible">
              <path
                ref={(el) => { mobilePathsRef.current[0] = el; }}
                d={MENISCUS_PATH_MOBILE}
                transform="translate(0, 2)"
                fill="none"
                stroke="rgba(3, 8, 22, 0.45)"
                strokeWidth="3.5"
              />
              <path
                ref={(el) => { mobilePathsRef.current[1] = el; }}
                d={MENISCUS_PATH_MOBILE}
                fill="none"
                stroke="rgba(255, 255, 255, 0.65)"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Lower Region (Below Meniscus) */}
          <div className="md:pt-12 space-y-5">
            <p className="text-slate-200/90 text-sm sm:text-base font-sans leading-relaxed max-w-xl">
              Undergraduate engineer at Padre Conceicao College of Engineering learning through building real systems — from full-stack web architectures and deep learning models to agentic LLM workflows.
            </p>

            {/* Action CTAs */}
            <div className="flex items-center gap-3 sm:gap-3.5 flex-wrap pt-1">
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

            {/* Footer Location Line */}
            <div className="pt-3.5 border-t border-white/15 flex items-center gap-2 font-mono text-xs text-slate-300/90">
              <MapPin className="w-3.5 h-3.5 text-slate-300/80 shrink-0" />
              <span>Goa, India</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Rounded Portrait Card */}
        <div className="md:col-span-5 relative flex items-center justify-center p-6 sm:p-8 lg:p-10">
          <div className="relative w-full max-w-[330px] aspect-[4/5] rounded-2xl overflow-hidden border border-white/25 bg-[#050B1A]/80 shadow-[0_20px_55px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.35)]">
            <SecurePortrait
              src={`${import.meta.env.BASE_URL}swayam.jpeg`}
              alt="Swayam Kiran Prabhu"
              className="w-full h-full filter contrast-[1.03] transition-transform duration-700 hover:scale-[1.02]"
            />
            {/* Subtle Glass Rim Overlay on Portrait */}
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
