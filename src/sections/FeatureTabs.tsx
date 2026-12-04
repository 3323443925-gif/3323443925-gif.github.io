import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, CircleCheck, CircleDot, ExternalLink, Play, Sparkles } from 'lucide-react';
import {
  demoVideos,
  featureTabs,
  projects,
  type ProjectAccent,
  type ProjectPanel,
  type ProjectTab,
  type VideoItem,
} from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SWAP: [number, number, number, number] = [0.22, 1, 0.36, 1];

const STAGE_BACKGROUNDS: Record<ProjectAccent, string> = {
  apricot: [
    'radial-gradient(52% 52% at 14% 12%, rgba(255,158,122,0.42), transparent 56%)',
    'radial-gradient(48% 48% at 92% 35%, rgba(255,224,138,0.34), transparent 55%)',
    'radial-gradient(48% 48% at 38% 100%, rgba(179,157,255,0.24), transparent 55%)',
    '#F4F1EC',
  ].join(', '),
  lilac: [
    'radial-gradient(52% 52% at 15% 15%, rgba(179,157,255,0.42), transparent 56%)',
    'radial-gradient(48% 48% at 90% 42%, rgba(143,211,255,0.36), transparent 55%)',
    'radial-gradient(46% 46% at 30% 100%, rgba(255,158,122,0.25), transparent 55%)',
    '#F3F1F0',
  ].join(', '),
  glacier: [
    'radial-gradient(52% 52% at 18% 12%, rgba(143,211,255,0.44), transparent 56%)',
    'radial-gradient(48% 48% at 88% 45%, rgba(179,157,255,0.32), transparent 55%)',
    'radial-gradient(46% 46% at 40% 100%, rgba(158,236,208,0.32), transparent 55%)',
    '#F1F3F2',
  ].join(', '),
  seafoam: [
    'radial-gradient(52% 52% at 16% 14%, rgba(158,236,208,0.46), transparent 56%)',
    'radial-gradient(48% 48% at 90% 38%, rgba(143,211,255,0.34), transparent 55%)',
    'radial-gradient(46% 46% at 36% 100%, rgba(255,224,138,0.28), transparent 55%)',
    '#F2F3EF',
  ].join(', '),
};

function StatusChip({ label }: { label: string }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-[6px] bg-positive-tint px-2 py-0.5 text-[11.5px] font-semibold text-positive">
      {label}
    </span>
  );
}

function PanelButtons({ tab, openVideo }: { tab: ProjectTab; openVideo: (v: VideoItem) => void }) {
  const demoVideo =
    tab.video && tab.id === 'campus'
      ? demoVideos.campus
      : tab.video && tab.id === 'ecommerce'
        ? demoVideos.ecommerce
        : null;

  return (
    <div className="mt-5 border-t border-line/80 pt-4">
      {demoVideo && (
        <button
          type="button"
          onClick={() => openVideo(demoVideo)}
          className="group mb-3.5 flex w-full cursor-pointer items-center gap-3 rounded-[14px] border border-line/90 bg-canvas/85 px-3.5 py-2.5 text-left transition-all duration-200 hover:border-iris/35 hover:bg-white hover:shadow-card"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform duration-200 group-hover:scale-105 group-hover:bg-iris">
            <Play size={12} className="ml-0.5 fill-current" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">{demoVideo.title}</span>
            <span className="block text-[11.5px] text-muted">点击预览完整流程录屏</span>
          </span>
          <span className="shrink-0 whitespace-nowrap font-mono text-[11px] font-medium text-iris">播放 ↗</span>
        </button>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <a href={`/projects/${tab.id}/`} className="btn-primary h-9 px-4 text-[13px]">
          {featureTabs.learnLabel}
          <ArrowRight size={13} className="ml-1.5" />
        </a>
        {tab.demoUrl && (
          <a
            href={tab.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary h-9 px-4 text-[13px]"
          >
            {featureTabs.demoLabel}
            <ExternalLink size={13} className="ml-1.5" />
          </a>
        )}
        {tab.repoUrl && (
          <a
            href={tab.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary h-9 px-4 text-[13px]"
          >
            {featureTabs.repoLabel}
            <ExternalLink size={13} className="ml-1.5" />
          </a>
        )}
      </div>
    </div>
  );
}

function ChecklistBody({ panel }: { panel: Extract<ProjectPanel, { kind: 'checklist' }> }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="m-0 text-[15px] font-semibold text-ink">{panel.header}</h4>
        <span className="whitespace-nowrap rounded-full bg-iris-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-iris">
          {panel.headerChip}
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-3">
        {panel.groups.map((g) => (
          <div key={g.label}>
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-medium text-ink-soft">{g.label}</span>
              <span className="font-mono text-muted tnum">
                {g.done}/{g.total}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEEAF6]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(g.done / g.total) * 100}%`,
                  background: 'linear-gradient(90deg, #FF9E7A, #B39DFF)',
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="my-4 h-px bg-line/80" />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {panel.tasks.map((task) => (
          <li key={task.title} className="flex min-h-8 items-center gap-2.5 py-0.5 text-[13.5px] text-ink">
            {task.state === 'done' ? (
              <CircleCheck size={15} className="shrink-0 text-positive" />
            ) : (
              <CircleDot size={15} className="shrink-0 text-caution" />
            )}
            <span className="min-w-0 flex-1 truncate">{task.title}</span>
            <span
              className={`ml-auto shrink-0 whitespace-nowrap rounded-[6px] px-2 py-0.5 text-[11.5px] font-semibold ${
                task.state === 'done' ? 'bg-positive-tint text-positive' : 'bg-caution-tint text-caution'
              }`}
            >
              {task.state === 'done' ? '已完成' : '进行中'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TableBody({ panel }: { panel: Extract<ProjectPanel, { kind: 'table' }> }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="m-0 text-[15px] font-semibold text-ink">{panel.header}</h4>
        <span className="whitespace-nowrap rounded-full bg-iris-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-iris">
          {panel.headerChip}
        </span>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {panel.columns.map((c, idx) => (
                <th
                  key={c}
                  className={`border-b border-line py-2 text-[11.5px] font-medium uppercase tracking-[0.04em] text-muted ${
                    idx === panel.columns.length - 1 ? 'whitespace-nowrap text-right' : 'pr-3 text-left'
                  }`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {panel.rows.map((row) => (
              <tr key={row.cells[0]}>
                {row.cells.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`border-b border-line/80 py-2.5 pr-3 align-top text-[13px] leading-snug ${
                      ci === 0 ? 'whitespace-nowrap font-semibold text-ink' : 'text-ink-soft'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
                <td className="whitespace-nowrap border-b border-line/80 py-2.5 text-right align-top">
                  <StatusChip label={row.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TimelineBody({ panel }: { panel: Extract<ProjectPanel, { kind: 'timeline' }> }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="m-0 text-[15px] font-semibold text-ink">{panel.header}</h4>
        <span className="whitespace-nowrap rounded-full bg-iris-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-iris">
          {panel.headerChip}
        </span>
      </div>
      <ol className="relative m-0 mt-4 flex list-none flex-col gap-3.5 p-0 pl-6">
        <span className="absolute bottom-1 left-[3px] top-1 w-px bg-line" aria-hidden="true" />
        {panel.steps.map((step, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-6 top-1 h-2 w-2 rounded-full bg-iris" aria-hidden="true" />
            <span className="font-mono text-[11.5px] text-muted tnum">{String(i + 1).padStart(2, '0')}</span>
            <p className="m-0 mt-0.5 text-[13.5px] leading-snug text-ink">{step}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function PanelCard({ tab, openVideo }: { tab: ProjectTab; openVideo: (v: VideoItem) => void }) {
  return (
    <div className="glass-strong w-full rounded-panel p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {tab.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-ink/[0.06] bg-canvas px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-soft"
            >
              {tech}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-[11px] font-semibold text-iris">
          <Sparkles size={12} />
          {tab.chip}
        </span>
      </div>

      {tab.panel.kind === 'checklist' && <ChecklistBody panel={tab.panel} />}
      {tab.panel.kind === 'table' && <TableBody panel={tab.panel} />}
      {tab.panel.kind === 'timeline' && <TimelineBody panel={tab.panel} />}
      <PanelButtons tab={tab} openVideo={openVideo} />
    </div>
  );
}

export default function FeatureTabs({ openVideo }: { openVideo: (v: VideoItem) => void }) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const prev = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
    if (!next && !prev) return;
    e.preventDefault();
    setActive((a) => (a + (next ? 1 : -1) + projects.length) % projects.length);
  };

  const current = projects[active];

  return (
    <section id="projects" className="py-[84px] md:py-28">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="mx-auto max-w-[720px] text-center"
        >
          <p className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-iris">
            {featureTabs.eyebrow}
          </p>
          <h2 className="text-balance mt-3 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.1] tracking-[-0.024em] text-ink">
            {featureTabs.h2}
          </h2>
          <p className="text-balance mt-4 text-[17px] leading-[1.65] text-ink-soft sm:text-[18px]">{featureTabs.sub}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, delay: 0.05, ease: ENTRANCE }}
          className="mt-12 md:mt-14"
        >
          <div
            className="mb-6 grid grid-cols-2 gap-2 lg:hidden"
            role="tablist"
            aria-label="项目切换"
            onKeyDown={onKeyDown}
          >
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                id={`mtab-${p.id}`}
                aria-selected={active === i}
                aria-controls={`panel-${p.id}`}
                onClick={() => setActive(i)}
                className={`flex min-h-[46px] cursor-pointer items-center gap-2 rounded-[14px] px-3.5 py-2.5 text-left text-[13.5px] font-semibold transition-all duration-200 ${
                  active === i
                    ? 'bg-ink text-white shadow-card'
                    : 'border border-line bg-surface text-ink-soft hover:text-ink'
                }`}
              >
                <span className={`font-mono text-[11px] tnum ${active === i ? 'text-white/60' : 'text-muted'}`}>
                  0{i + 1}
                </span>
                <span className="truncate">{p.shortTitle}</span>
              </button>
            ))}
          </div>

          <div className="mb-6 lg:hidden">
            <h3 className="m-0 font-display text-[20px] font-semibold text-ink">{current.title}</h3>
            <p className="m-0 mt-2 text-[14.5px] leading-[1.65] text-ink-soft">{current.summary}</p>
            <ul className="mt-3 flex list-none flex-col gap-2 p-0">
              {current.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-[13.5px] leading-[1.55] text-ink-soft">
                  <Check size={15} className="mt-0.5 shrink-0 text-iris" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-7">
            <div
              className="hidden flex-col gap-2 lg:col-span-5 lg:flex"
              role="tablist"
              aria-orientation="vertical"
              aria-label="项目列表"
              onKeyDown={onKeyDown}
            >
              {projects.map((p, i) => {
                const isActive = active === i;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    id={`tab-${p.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${p.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActive(i)}
                    className={`relative w-full cursor-pointer rounded-panel px-6 py-5 text-left transition-all duration-200 ${
                      isActive ? 'bg-surface shadow-card ring-1 ring-line' : 'hover:bg-surface/70'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="project-active-bar"
                        transition={{ duration: 0.3, ease: SWAP }}
                        aria-hidden="true"
                        className="absolute bottom-5 left-0 top-5 w-[3px] rounded-r-full bg-iris"
                      />
                    )}
                    <span className="flex items-center gap-3">
                      <span
                        className={`font-mono text-[12px] tnum ${isActive ? 'font-semibold text-iris' : 'text-muted'}`}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`font-display text-[19px] font-semibold tracking-[-0.015em] transition-colors ${
                          isActive ? 'text-ink' : 'text-muted'
                        }`}
                      >
                        {p.title}
                      </span>
                    </span>
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: SWAP }}
                          className="overflow-hidden"
                        >
                          <p className="mb-0 mt-2.5 text-[15px] leading-[1.65] text-ink-soft">{p.summary}</p>
                          <ul className="mb-0 mt-3.5 flex list-none flex-col gap-2 p-0">
                            {p.highlights.map((h) => (
                              <li key={h} className="flex items-start gap-2 text-[14px] leading-[1.55] text-ink-soft">
                                <Check size={15} className="mt-0.5 shrink-0 text-iris" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div
                className="relative flex min-h-[380px] items-center justify-center rounded-frame border border-line/60 px-4 py-6 transition-[background] duration-500 sm:px-7 sm:py-9 lg:min-h-[540px] lg:px-9"
                style={{ background: STAGE_BACKGROUNDS[current.accent] }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    role="tabpanel"
                    id={`panel-${current.id}`}
                    aria-labelledby={`tab-${current.id}`}
                    initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -10 }}
                    transition={{ duration: 0.28, ease: SWAP }}
                    className="w-full"
                  >
                    <PanelCard tab={current} openVideo={openVideo} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
