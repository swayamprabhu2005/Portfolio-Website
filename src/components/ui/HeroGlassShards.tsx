import React, { useRef } from 'react';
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

/**
 * Single continuous organic S-curve meniscus path sweeping across the middle
 * (below tagline, above bio) and curving upward between the left column and portrait.
 */
const MENISCUS_PATH_DESKTOP =
  'M -10,392 C 135,396 175,332 285,340 C 398,348 424,382 522,340 C 606,304 668,334 712,268 C 750,210 698,118 746,48 C 764,22 778,8 786,-8';

const MENISCUS_PATH_MOBILE =
  'M -10,24 C 120,44 220,6 340,28 C 460,48 580,10 710,26';

export const HeroGlassShards: React.FC<HeroGlassShardsProps> = ({
  onOpenResumeModal,
  scrollToSection,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const driftX = useSpring(rawX, { stiffness: 90, damping: 24, mass: 0.8 });
  const driftY = useSpring(rawY, { stiffness: 90, damping: 24, mass: 0.8 });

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
          d={MENISCUS_PATH_DESKTOP}
          fill="none"
          stroke="rgba(165, 243, 252, 0.22)"
          strokeWidth="6"
          strokeLinecap="round"
          filter="url(#meniscusGlow)"
        />

        {/* Crisp Specular Rim Highlight */}
        <path
          d={MENISCUS_PATH_DESKTOP}
          fill="none"
          stroke="url(#meniscusSpecular)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Subtle Secondary Double-Pane Glass Edge */}
        <path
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
                d={MENISCUS_PATH_MOBILE}
                transform="translate(0, 2)"
                fill="none"
                stroke="rgba(3, 8, 22, 0.45)"
                strokeWidth="3.5"
              />
              <path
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
