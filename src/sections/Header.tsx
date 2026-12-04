import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import Logo from '../components/Logo';
import { nav, site } from '../content';

const SWAP: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HeaderProps {
  routeKind: 'home' | 'project' | 'article';
}

export default function Header({ routeKind }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (routeKind !== 'home') {
      setActiveSection(routeKind === 'project' ? 'projects' : 'writing');
      return;
    }

    const ids = nav.map((n) => n.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0, 0.15, 0.4] },
    );

    elements.forEach((el) => observer.observe(el));

    const onTopReset = () => {
      if (window.scrollY < 240) setActiveSection('');
    };
    window.addEventListener('scroll', onTopReset, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onTopReset);
    };
  }, [routeKind]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[72px] transition-[background-color,border-color] duration-300 ${
        open
          ? 'border-b border-line bg-canvas'
          : scrolled || routeKind !== 'home'
            ? 'border-b border-[rgba(14,21,37,0.06)] bg-[rgba(251,250,248,0.84)] backdrop-blur-[16px] backdrop-saturate-[1.4]'
            : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-container items-center px-5 sm:px-6">
        <Logo />

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1.5 lg:flex" aria-label="主导航">
          {nav.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative rounded-full px-3.5 py-1.5 text-[14.5px] font-medium transition-colors duration-200 ${
                  isActive ? 'bg-ink/[0.06] text-ink' : 'text-ink-soft hover:bg-ink/[0.035] hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-[14.5px] font-medium text-ink-soft transition-colors duration-150 hover:text-ink lg:inline"
          >
            GitHub ↗
          </a>
          <a href="/#contact" className="btn-primary h-10 px-[18px] text-[14px]">
            联系我
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? '关闭菜单' : '打开菜单'}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:bg-mist lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* 项目与文章详情页阅读进度条 */}
      {routeKind !== 'home' && !open && (
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: progress,
            transformOrigin: '0% 50%',
            background: 'linear-gradient(90deg, #FF9E7A, #B39DFF, #8FD3FF)',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
        />
      )}

      {/* 移动端实底全高抽屉，彻底消除半透明透字 */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: SWAP }}
            className="fixed inset-x-0 bottom-0 top-[72px] z-50 flex flex-col justify-between overflow-y-auto bg-canvas px-6 pb-8 pt-6 lg:hidden"
          >
            <nav className="flex flex-col" aria-label="移动端导航">
              {nav.map((item, i) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: 0.03 + i * 0.035, ease: SWAP }}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between border-b border-line/80 py-4 font-display text-[22px] font-semibold tracking-[-0.015em] ${
                      isActive ? 'text-iris' : 'text-ink'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[12px] font-normal text-muted">0{i + 1}</span>
                  </motion.a>
                );
              })}
              <motion.a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.03 + nav.length * 0.035, ease: SWAP }}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-line/80 py-4 font-display text-[22px] font-semibold tracking-[-0.015em] text-ink"
              >
                <span>GitHub</span>
                <span className="font-mono text-[13px] font-normal text-muted">↗</span>
              </motion.a>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.2, ease: SWAP }}
              className="mt-8 flex flex-col gap-4"
            >
              <a
                href="/#contact"
                onClick={() => setOpen(false)}
                className="btn-primary h-12 w-full text-[15px]"
              >
                联系我
                <ArrowRight size={16} className="ml-2" />
              </a>
              <p className="m-0 flex items-center justify-center gap-2 text-[13px] text-muted">
                <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-positive" aria-hidden="true" />
                {site.status}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
