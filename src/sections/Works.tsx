import { useRef } from 'react';
import { motion } from 'motion/react';
import WorkVideoCard from '../components/WorkVideoCard';
import { works, worksSection, type VideoItem } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface VideoPlaylistPayload {
  items: VideoItem[];
  startIndex: number;
}

export default function Works({
  openPlaylist,
}: {
  openPlaylist: (payload: VideoPlaylistPayload) => void;
}) {
  // 缓存每条视频真实探测到的宽高比，点开播放器时零闪烁直接匹配竖屏/横屏比例
  const ratioMapRef = useRef<Record<string, number>>({});

  const handleOpen = (startIndex: number) => {
    const items: VideoItem[] = works.map((work, i) => {
      const detectedRatio = ratioMapRef.current[work.src];
      return {
        index: `CUT ${String(i + 1).padStart(2, '0')}`,
        title: work.title,
        src: work.src,
        orientation:
          detectedRatio !== undefined
            ? detectedRatio < 1
              ? 'portrait'
              : 'landscape'
            : 'portrait',
        aspectRatio: detectedRatio,
      };
    });
    openPlaylist({ items, startIndex });
  };

  return (
    <section id="works" className="py-[84px] md:py-28">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="max-w-[680px]"
        >
          <p className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-iris">
            {worksSection.eyebrow}
          </p>
          <h2 className="text-balance mt-3 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.1] tracking-[-0.024em] text-ink">
            {worksSection.h2}
          </h2>
          <p className="text-pretty mt-4 text-[17px] leading-[1.65] text-ink-soft sm:text-[18px]">
            {worksSection.sub}
          </p>
        </motion.div>

        {/* 10 条作品：移动端 2 列、桌面端 5 列，直接展示视频画面（9:16 竖屏卡片） */}
        <div className="mt-12 grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 md:grid-cols-5">
          {works.map((work, i) => (
            <WorkVideoCard
              key={work.src}
              work={work}
              index={i}
              onMetaDetected={(ratio) => {
                ratioMapRef.current[work.src] = ratio;
              }}
              onOpen={() => handleOpen(i)}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="mt-16"
        >
          <p className="text-balance m-0 text-center font-display text-[19px] font-medium tracking-[-0.01em] text-ink-soft">
            “{worksSection.craftQuote}”
          </p>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {worksSection.craft.map((c) => (
              <div
                key={c.num}
                className="rounded-panel border border-line bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-iris">{c.num}</span>
                <h3 className="m-0 mt-2 font-display text-[19px] font-semibold text-ink">{c.title}</h3>
                <p className="m-0 mt-2 text-[14px] leading-[1.75] text-ink-soft">{c.text}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="mt-12 flex flex-col justify-between gap-1.5 border-t border-line pt-4 font-mono text-[11px] tracking-[0.04em] text-muted sm:flex-row">
          <span>{worksSection.foot[0]}</span>
          <span>{worksSection.foot[1]}</span>
        </div>
      </div>
    </section>
  );
}
