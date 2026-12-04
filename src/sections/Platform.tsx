import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Cloud,
  Code2,
  Database,
  GitBranch,
  KeyRound,
  Layers,
  Package,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  type LucideIcon,
} from 'lucide-react';
import CodeCard from '../components/panels/CodeCard';
import { platform } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const ICONS: Record<string, LucideIcon> = {
  code: Code2,
  database: Database,
  layers: Layers,
  brain: Brain,
  sparkles: Sparkles,
  key: KeyRound,
  cloud: Cloud,
  branch: GitBranch,
  package: Package,
  terminal: Terminal,
  send: Send,
};

export default function Platform() {
  const [activeTile, setActiveTile] = useState(0);
  const [codeTabId, setCodeTabId] = useState(platform.card2.tabs[0].id);

  const selectedTile = platform.card1.tiles[activeTile] ?? platform.card1.tiles[0];
  const currentCodeTab =
    platform.card2.tabs.find((t) => t.id === codeTabId) ?? platform.card2.tabs[0];

  const handleTileSelect = (index: number) => {
    setActiveTile(index);
    const tile = platform.card1.tiles[index];
    if (tile?.codeTab) {
      setCodeTabId(tile.codeTab);
    }
  };

  return (
    <section id="stack" className="py-[84px] md:py-28">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="max-w-[680px]"
        >
          <p className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-iris">
            {platform.eyebrow}
          </p>
          <h2 className="text-balance mt-3 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.1] tracking-[-0.024em] text-ink">
            {platform.h2}
          </h2>
          <p className="text-pretty mt-4 text-[17px] leading-[1.65] text-ink-soft sm:text-[18px]">{platform.sub}</p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, ease: ENTRANCE }}
            className="rounded-frame border border-line bg-surface p-6 shadow-card md:p-8 lg:col-span-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="m-0 font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">
                {platform.card1.title}
              </h3>
              <span className="font-mono text-[11px] text-muted">点击工具联动右侧代码</span>
            </div>
            <p className="m-0 mt-1.5 text-[15px] leading-[1.6] text-ink-soft">{platform.card1.text}</p>

            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {platform.card1.tiles.map((tile, i) => {
                const Icon = ICONS[tile.icon] ?? Code2;
                const isSelected = activeTile === i;
                return (
                  <button
                    key={tile.label}
                    type="button"
                    onMouseEnter={() => setActiveTile(i)}
                    onClick={() => handleTileSelect(i)}
                    aria-pressed={isSelected}
                    className="group flex cursor-pointer flex-col items-center gap-2 rounded-[16px] p-1 text-center focus-visible:outline-none"
                  >
                    <span
                      className={`grid h-[52px] w-full place-items-center rounded-[15px] border transition-all duration-200 ${
                        isSelected
                          ? 'border-iris/40 bg-iris-tint/70 text-iris shadow-card -translate-y-0.5'
                          : 'border-line bg-canvas/70 text-ink-soft group-hover:-translate-y-0.5 group-hover:border-line group-hover:bg-surface group-hover:text-ink'
                      }`}
                    >
                      <Icon size={21} strokeWidth={1.85} />
                    </span>
                    <span
                      className={`text-[11.5px] leading-tight transition-colors ${
                        isSelected ? 'font-semibold text-ink' : 'text-muted group-hover:text-ink-soft'
                      }`}
                    >
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[14px] border border-line/80 bg-canvas px-4 py-3 text-[13px]">
              <span className="font-semibold text-ink">{selectedTile.label}</span>
              <span className="text-muted" aria-hidden="true">
                ·
              </span>
              <span className="text-muted">应用于</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedTile.usedIn.map((proj) => (
                  <span
                    key={proj}
                    className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-medium text-ink-soft ring-1 ring-line/80"
                  >
                    {proj}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, delay: 0.05, ease: ENTRANCE }}
            className="flex flex-col justify-between rounded-frame bg-ink p-6 text-white shadow-panel md:p-8 lg:col-span-5 lg:row-span-2"
          >
            <div>
              <h3 className="m-0 font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.015em] text-white">
                {platform.card2.title}
              </h3>
              <p className="m-0 mt-1.5 text-[15px] leading-[1.6] text-white/70">{platform.card2.text}</p>
              <div className="mt-6">
                <CodeCard activeTabId={codeTabId} onSelectTab={setCodeTabId} />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[12px] text-white/60">
              <span className="flex items-center gap-2">
                <span className="animate-pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-positive" aria-hidden="true" />
                {currentCodeTab.note}
              </span>
              <span className="font-mono text-[11px] text-white/45">{currentCodeTab.project}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, delay: 0.1, ease: ENTRANCE }}
            className="rounded-frame border border-line bg-surface p-6 shadow-card md:p-8 lg:col-span-7"
          >
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="m-0 font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">
                  {platform.card3.title}
                </h3>
                <p className="m-0 mt-1.5 text-[15px] leading-[1.6] text-ink-soft">{platform.card3.text}</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {platform.card3.chips.map((chip) => (
                  <span
                    key={chip}
                    className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-canvas/80 px-4 py-2 text-[13.5px] font-medium text-ink transition-colors hover:border-positive/40 hover:bg-surface"
                  >
                    <ShieldCheck size={15} className="shrink-0 text-positive" />
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
