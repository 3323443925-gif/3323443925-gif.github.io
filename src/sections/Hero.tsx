import { useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import MeshGradient from '../components/MeshGradient';
import HeroOverviewPanel from '../components/panels/HeroOverviewPanel';
import StackPanel from '../components/panels/StackPanel';
import ArticleToast from '../components/panels/ArticleToast';
import { hero } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return isDesktop;
}

export default function Hero() {
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();
  const sectionRef = useRef<HTMLElement | null>(null);

  // 克制的 3D 呼吸角度：既保留灵动玻璃层次，又绝不扭曲文字或引起错位遮挡
  const base = isDesktop ? { x: 4, y: -7 } : { x: 0, y: 0 };
  const spring = { stiffness: 90, damping: 20 };
  const rx = useSpring(base.x, spring);
  const ry = useSpring(base.y, spring);

  useEffect(() => {
    rx.set(base.x);
    ry.set(base.y);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDesktop]);

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduced || !isDesktop || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(base.y + nx * 4.5);
    rx.set(base.x - ny * 3);
  };

  const onPointerLeave = () => {
    rx.set(base.x);
    ry.set(base.y);
  };

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const tilt = useMotionTemplate`rotateX(${rx}deg) rotateY(${ry}deg)`;

  const textReveal = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: ENTRANCE },
  });

  const panelReveal = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 28, scale: reduced ? 1 : 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.7, delay, ease: ENTRANCE },
  });

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative overflow-hidden pb-24 pt-[112px] lg:min-h-[820px] lg:pb-32 lg:pt-[136px]"
    >
      <MeshGradient seed={1} className="absolute inset-0 z-0" />

      {/* 极柔和的左侧柔光衬底：保证无论背景渐变如何流动，文字始终高对比清晰 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(65% 75% at 22% 42%, rgba(251,250,248,0.52) 0%, rgba(251,250,248,0.16) 55%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto grid max-w-container grid-cols-1 items-center gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-10">
        {/* 左侧身份与叙事 */}
        <div className="lg:col-span-6">
          <motion.div {...textReveal(0)}>
            <a
              href={hero.eyebrow.href}
              className="glass-chip group inline-flex h-8 items-center gap-2 rounded-full py-0 pl-1.5 pr-3.5 text-[13px] font-medium text-ink transition-colors hover:bg-white/85"
            >
              <span className="flex h-5 items-center rounded-full bg-ink px-2 font-mono text-[10.5px] font-semibold tracking-[0.04em] text-white">
                {hero.eyebrow.pill}
              </span>
              <span>{hero.eyebrow.text}</span>
              <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-[3px]" />
            </a>
          </motion.div>

          <motion.h1
            {...textReveal(0.05)}
            className="text-balance mt-6 max-w-[600px] font-display text-[clamp(38px,5.2vw,72px)] font-semibold leading-[1.09] tracking-[-0.025em] text-ink"
          >
            {hero.h1[0]}
            <br />
            {hero.h1[1]}
          </motion.h1>

          <motion.p
            {...textReveal(0.1)}
            className="text-pretty mt-5 max-w-[500px] text-[17px] leading-[1.7] text-ink-soft sm:text-[18.5px]"
          >
            {hero.subline}
          </motion.p>

          <motion.div
            {...textReveal(0.14)}
            className="mt-8 flex flex-col items-start gap-3.5 sm:flex-row sm:items-center sm:gap-5"
          >
            <a href={hero.ctaPrimary.href} className="btn-primary group h-12 w-full px-6 text-[15px] sm:w-auto">
              {hero.ctaPrimary.label}
              <ArrowRight size={16} className="ml-2 transition-transform duration-200 group-hover:translate-x-[3px]" />
            </a>
            <a
              href={hero.ctaSecondary.href}
              className="group inline-flex h-11 items-center text-[15px] font-semibold text-ink transition-colors hover:text-iris"
            >
              {hero.ctaSecondary.label}
              <ArrowRight size={15} className="ml-1.5 transition-transform duration-200 group-hover:translate-x-[3px]" />
            </a>
          </motion.div>

          <motion.ul
            {...textReveal(0.18)}
            className="mt-8 flex list-none flex-wrap items-center gap-x-3 gap-y-2 p-0 text-[13px] font-medium text-ink-soft/90"
          >
            {hero.trust.map((item, i) => (
              <li key={item} className="flex items-center gap-3">
                {i > 0 && <span className="h-1 w-1 rounded-full bg-ink/30" aria-hidden="true" />}
                {item}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* 右侧玻璃展台：零遮挡错落结构，桌面保留轻微 3D 呼吸，移动端干练直排 */}
        <div className="lg:col-span-6" style={{ perspective: isDesktop ? '1400px' : undefined }}>
          <motion.div
            style={{
              y: isDesktop && !reduced ? stageY : 0,
              transform: isDesktop && !reduced ? tilt : undefined,
              transformStyle: isDesktop ? 'preserve-3d' : undefined,
            }}
            className="mx-auto flex w-full max-w-[520px] flex-col gap-3.5 lg:ml-auto lg:mr-0"
          >
            {/* 上层外挂精炼技术栈条（仅桌面端呈现，移动端保持克制不重复） */}
            <motion.div
              {...panelReveal(0.1)}
              className="hidden self-end lg:block lg:w-[82%]"
              style={{ transform: 'translateZ(26px)' }}
            >
              <StackPanel />
            </motion.div>

            {/* 中层核心：项目总览主卡（100% 完整露出，零任何元素遮挡） */}
            <motion.div {...panelReveal(0.16)} className="w-full" style={{ transform: 'translateZ(10px)' }}>
              <HeroOverviewPanel />
            </motion.div>

            {/* 下层外挂：最新文章精读提示条（独立居于主卡下方偏左，零压字） */}
            <motion.div
              {...panelReveal(0.22)}
              className="w-full lg:w-[88%]"
              style={{ transform: 'translateZ(34px)' }}
            >
              <ArticleToast />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* 柔和弧形底部过渡到暖米纸画布 */}
      <svg
        className="pointer-events-none absolute bottom-0 left-0 z-[5] h-[56px] w-full md:h-[112px]"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 40 C 380 112, 1060 112, 1440 40 L1440 120 L0 120 Z" fill="#FBFAF8" />
      </svg>
    </section>
  );
}
