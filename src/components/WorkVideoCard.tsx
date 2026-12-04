import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Maximize2, Play } from 'lucide-react';
import { acquireVideoSlot } from '../lib/videoLoadQueue';
import type { Work } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatDuration(seconds: number): string | null {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface WorkVideoCardProps {
  work: Work;
  index: number;
  onMetaDetected?: (ratio: number) => void;
  onOpen: () => void;
}

export default function WorkVideoCard({ work, index, onMetaDetected, onOpen }: WorkVideoCardProps) {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const releaseSlotRef = useRef<(() => void) | null>(null);
  const targetTimeRef = useRef<number>(work.posterTime ?? 0.5);

  const [inView, setInView] = useState(false);
  const [allowLoad, setAllowLoad] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [durationLabel, setDurationLabel] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const pad = String(index + 1).padStart(2, '0');
  const defaultFrameTime = work.posterTime ?? 0.5;
  // 仅拉取首帧 metadata，未点开绝不完整下载；#t=0.5 跳过片头黑场
  const mediaSrc = `${work.src}#t=${defaultFrameTime}`;

  // 1. 视口懒加载：未滚动到作品区前，不发起任何视频网络请求（0 KB 额外开销）
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px 0px', threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 2. 并发限流队列：进入视口后排队获取槽位（最多 2 路并行抽帧，3.5s 超时自动放行）
  useEffect(() => {
    if (!inView) return;
    let fallbackTimer: number | null = null;
    const cancel = acquireVideoSlot((release) => {
      releaseSlotRef.current = release;
      setAllowLoad(true);
      fallbackTimer = window.setTimeout(() => {
        release();
        releaseSlotRef.current = null;
      }, 3500);
    });

    return () => {
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      cancel();
      releaseSlotRef.current = null;
    };
  }, [inView]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const releaseSlot = () => {
    if (releaseSlotRef.current) {
      releaseSlotRef.current();
      releaseSlotRef.current = null;
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.videoWidth > 0 && video.videoHeight > 0) {
      onMetaDetected?.(video.videoWidth / video.videoHeight);
    }

    const dur = video.duration;
    setDurationLabel(formatDuration(dur));

    const safeTime =
      Number.isFinite(dur) && dur > 0
        ? dur <= defaultFrameTime + 0.25
          ? Math.max(0.1, dur * 0.2)
          : defaultFrameTime
        : defaultFrameTime;

    targetTimeRef.current = safeTime;
    try {
      video.currentTime = safeTime;
    } catch {
      // 忽略部分移动浏览器未就绪时的 seek 异常
    }
  };

  const handleFrameReady = () => {
    const video = videoRef.current;
    if (video && video.videoWidth > 0) {
      setFrameReady(true);
      releaseSlot();
    }
  };

  const startHoverPreview = () => {
    if (reduced || failed || !allowLoad) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    hoverTimerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 1) return;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise) {
        playPromise.then(() => setPreviewing(true)).catch(() => setPreviewing(false));
      }
    }, 220);
  };

  const stopHoverPreview = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    const video = videoRef.current;
    setPreviewing(false);
    if (!video) return;
    if (!video.paused) {
      video.pause();
    }
    if (video.readyState >= 1) {
      try {
        video.currentTime = targetTimeRef.current;
      } catch {
        // 忽略复位异常
      }
    }
  };

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.55, delay: (index % 5) * 0.04, ease: ENTRANCE }}
      className="min-w-0"
    >
      <button
        type="button"
        onClick={() => {
          stopHoverPreview();
          onOpen();
        }}
        onMouseEnter={startHoverPreview}
        onMouseLeave={stopHoverPreview}
        aria-label={`播放${work.title}`}
        className="group relative block w-full cursor-pointer overflow-hidden rounded-[16px] border border-line bg-[#111726] text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
      >
        {/* 竖屏 9:16 视频展示框：无静态封面遮挡，按视口+限流队列仅加载首帧，不点开不拉全片 */}
        <span className="relative block aspect-[9/16] w-full overflow-hidden bg-[#111726]">
          {/* 加载首帧前的极轻动态微光占位 */}
          {!frameReady && !failed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#161E31] via-[#111726] to-[#1A2338]"
            />
          )}

          {allowLoad && (
            <video
              ref={videoRef}
              src={mediaSrc}
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              aria-hidden="true"
              onLoadedMetadata={handleLoadedMetadata}
              onLoadedData={handleFrameReady}
              onSeeked={handleFrameReady}
              onError={() => {
                setFailed(true);
                setPreviewing(false);
                releaseSlot();
              }}
              className="pointer-events-none block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}

          {/* 极轻上下边缘暗角，仅保证角落胶囊与播放钮清晰 */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[rgba(10,14,26,0.48)] to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[rgba(10,14,26,0.62)] to-transparent"
          />

          {/* 左上角序号 */}
          <span
            aria-hidden="true"
            className="absolute left-2.5 top-2.5 inline-flex h-6 items-center rounded-full border border-white/15 bg-[rgba(14,21,37,0.58)] px-2 font-mono text-[10px] font-semibold tracking-[0.06em] text-white/95 backdrop-blur-md tnum"
          >
            {pad}
          </span>

          {/* 右上角：悬停预览态或真实时长 */}
          {(previewing || durationLabel) && (
            <span
              aria-hidden="true"
              className="absolute right-2.5 top-2.5 inline-flex h-6 items-center gap-1.5 rounded-full border border-white/15 bg-[rgba(14,21,37,0.58)] px-2 font-mono text-[10px] font-medium text-white/95 backdrop-blur-md tnum"
            >
              {previewing ? (
                <>
                  <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-[#00AEEC]" />
                  预览中
                </>
              ) : (
                durationLabel
              )}
            </span>
          )}

          {/* 右下角播放触发钮 */}
          <span
            aria-hidden="true"
            className={`absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full border shadow-card backdrop-blur-md transition-all duration-200 group-hover:scale-105 ${
              previewing
                ? 'border-[#00AEEC]/60 bg-[#00AEEC] text-white'
                : 'border-white/90 bg-white/95 text-ink group-hover:border-[#00AEEC] group-hover:bg-[#00AEEC] group-hover:text-white'
            }`}
          >
            {previewing ? <Maximize2 size={13} /> : <Play size={13} className="ml-0.5 fill-current" />}
          </span>
        </span>
      </button>

      <div className="pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="m-0 font-mono text-[10.5px] tracking-[0.08em] text-muted">CUT {pad}</p>
          {durationLabel && <span className="font-mono text-[10.5px] text-muted tnum">{durationLabel}</span>}
        </div>
        <h3 className="m-0 mt-1 text-[14.5px] font-semibold leading-[1.35] text-ink">{work.title}</h3>
        <p className="m-0 mt-1 font-mono text-[10.5px] tracking-[0.04em] text-muted">{work.tag}</p>
      </div>
    </motion.article>
  );
}
