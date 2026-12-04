import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import MeshGradient from '../components/MeshGradient';
import { finalCta, site } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function FinalCta() {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);

  const copyGithub = async () => {
    try {
      await navigator.clipboard.writeText(site.github);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 忽略剪贴板权限拒绝
    }
  };

  return (
    <section id="contact" className="pb-20 pt-8 md:pb-24 md:pt-12">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: reduced ? 1 : 0.985 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.7, ease: ENTRANCE }}
          className="relative min-h-[360px] overflow-hidden rounded-cta md:min-h-[410px]"
          style={{ boxShadow: '0 0 0 1px rgba(14,21,37,0.06)' }}
        >
          <MeshGradient seed={7} className="absolute inset-0 z-0" />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'radial-gradient(65% 70% at 50% 50%, rgba(251,250,248,0.52) 0%, rgba(251,250,248,0.12) 68%, transparent 100%)',
            }}
          />

          <div className="relative z-10 flex min-h-[360px] flex-col items-center justify-center px-6 py-16 text-center md:min-h-[410px]">
            <h2 className="text-balance m-0 max-w-[820px] font-display text-[clamp(28px,4vw,52px)] font-semibold leading-[1.12] tracking-[-0.024em] text-ink">
              有项目、文章或想法，
              <br className="sm:hidden" />
              欢迎聊聊。
            </h2>
            <p className="text-balance mt-5 max-w-[540px] text-[16.5px] leading-[1.68] text-ink-soft sm:text-[18px]">
              {finalCta.sub}
            </p>
            <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
              <a
                href={finalCta.primary.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary group h-12 w-full px-6 text-[15px] sm:w-auto"
              >
                {finalCta.primary.label}
                <ArrowRight size={16} className="ml-2 transition-transform duration-200 group-hover:translate-x-[3px]" />
              </a>
              <button
                type="button"
                onClick={copyGithub}
                className="glass-chip inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-ink transition-all duration-200 hover:-translate-y-px hover:bg-white/85 sm:w-auto"
              >
                {copied ? (
                  <>
                    <Check size={16} className="text-positive" />
                    <span className="text-positive">已复制 GitHub 链接</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} />
                    <span>{finalCta.secondary.label}</span>
                  </>
                )}
              </button>
            </div>
            <p className="m-0 mt-5 text-[13px] font-medium text-ink-soft/90">{finalCta.note}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
