import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, ExternalLink } from 'lucide-react';
import Prose, { extractHeadings } from '../components/Prose';
import InlineVideo from '../components/InlineVideo';
import { featureTabs, projects, site } from '../content';
import type { ProjectTab } from '../content';
import { CSS_FALLBACK_BACKGROUND } from '../gl/mesh';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function ProjectDetail({ project }: { project: ProjectTab }) {
  const index = projects.findIndex((item) => item.id === project.id);
  const prev = projects[index - 1];
  const next = projects[index + 1];

  const headings = useMemo(() => extractHeadings(project.body), [project.body]);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    const previous = document.title;
    document.title = `${project.title} · ${site.name}`;
    return () => {
      document.title = previous;
    };
  }, [project.title]);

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
          className="pointer-events-none absolute inset-x-0 top-0 h-[440px] opacity-55"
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
            transition={{ duration: 0.4, ease: ENTRANCE }}
            aria-label="面包屑导航"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-muted"
          >
            <a href="/#projects" className="transition-colors duration-150 hover:text-iris">
              项目
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-ink-soft">/projects/{project.id}/</span>
          </motion.nav>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.04, ease: ENTRANCE }}
            className="mt-6 max-w-[780px]"
          >
            <span className="glass-chip inline-flex h-8 items-center rounded-full px-4 text-[13px] font-medium text-ink">
              {project.role} · {project.date.slice(0, 4)}
            </span>
            <h1 className="text-balance mt-5 font-display text-[clamp(34px,5vw,64px)] font-semibold leading-[1.09] tracking-[-0.026em] text-ink">
              {project.title}
            </h1>
            <p className="text-pretty mt-5 max-w-[580px] text-[17.5px] leading-[1.68] text-ink-soft">
              {project.summary}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-iris-tint px-3 py-1 text-[12.5px] font-semibold text-iris"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary h-11 px-5 text-[14.5px]"
                >
                  {featureTabs.demoLabel}
                  <ExternalLink size={15} className="ml-2" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary h-11 px-5 text-[14.5px]"
                >
                  {featureTabs.repoLabel}
                  <ExternalLink size={15} className="ml-2" />
                </a>
              )}
              <a href="/#projects" className="btn-secondary h-11 px-5 text-[14.5px]">
                <ArrowLeft size={15} className="mr-2" />
                返回项目区
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {project.video && (
        <section className="pb-4">
          <div className="mx-auto w-full max-w-container px-5 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.6, ease: ENTRANCE }}
              className="mx-auto max-w-[980px]"
            >
              <p className="mb-3 font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-iris">
                System Demo
              </p>
              <InlineVideo
                src={project.video.src}
                poster={project.video.poster}
                title={project.title}
                frame={project.video.frame}
              />
            </motion.div>
          </div>
        </section>
      )}

      <section className="pb-24 pt-12">
        <div className="mx-auto grid w-full max-w-container gap-12 px-5 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-panel border border-line bg-surface p-5 shadow-card">
              <p className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                核心要点
              </p>
              <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
                {project.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-[1.58] text-ink-soft">
                    <Check size={15} className="mt-0.5 shrink-0 text-iris" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="my-4 h-px bg-line/80" />
              <dl className="m-0 flex flex-col gap-2 font-mono text-[11.5px] text-muted">
                <div className="flex justify-between gap-3">
                  <dt>最近更新</dt>
                  <dd className="m-0 text-ink-soft tnum">{project.updated}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>项目职责</dt>
                  <dd className="m-0 text-ink-soft">{project.role}</dd>
                </div>
              </dl>
            </div>

            {headings.length > 0 && (
              <div className="mt-4 hidden rounded-panel border border-line bg-surface p-5 shadow-card lg:block">
                <p className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  页内目录
                </p>
                <nav aria-label="项目章节目录" className="mt-3">
                  <ul className="m-0 flex list-none flex-col gap-1 p-0">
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
          </aside>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: ENTRANCE }}
            className="min-w-0 max-w-[720px]"
          >
            <Prose blocks={project.body} />

            <nav aria-label="项目导航" className="mt-14 grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
              {prev ? (
                <a
                  href={`/projects/${prev.id}/`}
                  className="rounded-panel border border-line bg-surface p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                    ← 上一个项目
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
                  href={`/projects/${next.id}/`}
                  className="rounded-panel border border-line bg-surface p-5 text-right shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="block font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted">
                    下一个项目 →
                  </span>
                  <span className="mt-2 block font-display text-[15.5px] font-semibold leading-[1.45] text-ink">
                    {next.title}
                  </span>
                </a>
              )}
            </nav>

            <div className="mt-8 flex justify-end">
              <a href="/#projects" className="btn-secondary h-10 px-4 text-[13px]">
                回到项目区
                <ArrowRight size={14} className="ml-1.5" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
