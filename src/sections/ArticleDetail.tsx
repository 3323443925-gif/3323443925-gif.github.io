import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Clock, ExternalLink } from 'lucide-react';
import Prose, { extractHeadings } from '../components/Prose';
import { articles, site, type Article } from '../content';
import { CSS_FALLBACK_BACKGROUND } from '../gl/mesh';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ArticleDetail({ article }: { article: Article }) {
  const index = articles.findIndex((item) => item.slug === article.slug);
  const prev = articles[index - 1];
  const next = articles[index + 1];

  const headings = useMemo(() => extractHeadings(article.blocks), [article.blocks]);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    const previous = document.title;
    document.title = `${article.title} · ${site.name}`;
    return () => {
      document.title = previous;
    };
  }, [article.title]);

  useEffect(() => {
    setActiveId(headings[0]?.id ?? '');
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <>
      <section className="relative overflow-hidden pb-14 pt-[124px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-55"
          style={{
            backgroundColor: '#FFF1E4',
            backgroundImage: CSS_FALLBACK_BACKGROUND,
            maskImage: 'linear-gradient(#000 26%, transparent)',
            WebkitMaskImage: 'linear-gradient(#000 26%, transparent)',
          }}
        />
        <div className="relative mx-auto w-full max-w-container px-5 sm:px-6">
          <motion.nav
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: ENTRANCE }}
            aria-label="面包屑导航"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-muted"
          >
            <a href="/#writing" className="transition-colors duration-150 hover:text-iris">
              文章
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-ink-soft">/writing/{article.slug}/</span>
          </motion.nav>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.04, ease: ENTRANCE }}
            className="mt-6 max-w-[780px]"
          >
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[12px] text-ink-soft">
              <span className="glass-chip inline-flex h-7 items-center rounded-full px-3 tnum">{article.date}</span>
              <span className="glass-chip inline-flex h-7 items-center gap-1.5 rounded-full px-3">
                <Clock size={12} className="text-iris" />
                {article.minutes} 分钟阅读
              </span>
            </div>

            <h1 className="text-balance mt-5 font-display text-[clamp(30px,4.5vw,54px)] font-semibold leading-[1.12] tracking-[-0.025em] text-ink">
              {article.title}
            </h1>

            <p className="text-pretty mt-5 max-w-[620px] text-[17.5px] leading-[1.7] text-ink-soft">
              {article.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-iris-tint px-3 py-1 text-[12px] font-semibold text-iris"
                >
                  {tag}
                </span>
              ))}
              <a href="/#writing" className="btn-secondary ml-auto h-9 px-4 text-[13px]">
                <ArrowLeft size={14} className="mr-1.5" />
                返回文章列表
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pb-24 pt-6">
        <div className="mx-auto grid w-full max-w-container gap-12 px-5 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* 左侧目录 + 作者卡片 */}
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            {headings.length > 0 && (
              <div className="rounded-panel border border-line bg-surface p-5 shadow-card">
                <p className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  目录
                </p>
                <nav aria-label="文章目录" className="mt-3.5">
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                    {headings.map((h) => {
                      const isCurrent = activeId === h.id;
                      return (
                        <li key={h.id}>
                          <a
                            href={`#${h.id}`}
                            className={`block rounded-[8px] px-2.5 py-1.5 text-[13px] leading-snug transition-colors ${
                              isCurrent
                                ? 'bg-iris-tint/70 font-semibold text-iris'
                                : 'text-ink-soft hover:bg-canvas hover:text-ink'
                            }`}
                          >
                            {h.text}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            )}

            <div className="mt-4 rounded-panel border border-line bg-surface p-5 shadow-card">
              <div className="flex items-center gap-3">
                <div
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] font-display text-[15px] font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg, #FF9E7A, #B39DFF, #8FD3FF)' }}
                  aria-hidden="true"
                >
                  {site.monogram}
                </div>
                <div className="min-w-0">
                  <p className="m-0 truncate font-display text-[15px] font-semibold text-ink">{site.name}</p>
                  <p className="m-0 text-[12px] text-muted">{site.role}</p>
                </div>
              </div>
              <p className="m-0 mt-3 text-[13px] leading-[1.6] text-ink-soft">{site.tagline}</p>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-iris hover:underline"
              >
                GitHub 主页
                <ExternalLink size={12} />
              </a>
            </div>
          </aside>

          {/* 右侧黄金行宽精读正文 */}
          <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: ENTRANCE }}
            className="min-w-0 max-w-[680px]"
          >
            <Prose blocks={article.blocks} />

            <nav aria-label="文章导航" className="mt-14 grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
              {prev ? (
                <a
                  href={`/writing/${prev.slug}/`}
                  className="rounded-panel border border-line bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                    ← 上一篇
                  </span>
                  <span className="mt-2 block font-display text-[15.5px] font-semibold leading-[1.45] text-ink">
                    {prev.title}
                  </span>
                </a>
              ) : (
                <span />
              )}
              {next && (
                <a
                  href={`/writing/${next.slug}/`}
                  className="rounded-panel border border-line bg-surface p-5 text-right shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                    下一篇 →
                  </span>
                  <span className="mt-2 block font-display text-[15.5px] font-semibold leading-[1.45] text-ink">
                    {next.title}
                  </span>
                </a>
              )}
            </nav>

            <div className="mt-8 flex justify-end">
              <a href="/#writing" className="btn-secondary h-10 px-4 text-[13px]">
                回到文章区
                <ArrowRight size={14} className="ml-1.5" />
              </a>
            </div>
          </motion.article>
        </div>
      </section>
    </>
  );
}
