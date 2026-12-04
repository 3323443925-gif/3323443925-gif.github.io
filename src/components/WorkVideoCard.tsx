import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Maximize2, Play } from 'lucide-react';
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(work.posterTime ?? 0.5);

  const [previewing, setPreviewing] = useState(false);
  const [durationLabel, setDurationLabel] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const pad = String(index + 1).padStart(2, '0');
  const defaultFrameTime = work.posterTime ?? 0.5;
  // 直接展示视频本身（无静态图片封面遮挡），#t=0.5 避开片头常见黑帧并兼容 iOS/Android/桌面端首帧渲染
  const mediaSrc = `${work.src}#t=${defaultFrameTime}`;

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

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

  const startHoverPreview = () => {
    if (reduced || failed) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    hoverTimerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 1) return;
      video.muted = true;
      const playPromise = video.play();
      if (playPromise) {
        playPromise.then(() => setPreviewing(true)).catch(() => setPreviewing(false));
      }
    }, 150);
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
        {/* 竖屏短视频原生 9:16 展示框，直接渲染视频无任何封面图片遮挡 */}
        <span className="relative block aspect-[9/16] w-full overflow-hidden bg-[#111726]">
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
            onError={() => {
              setFailed(true);
              setPreviewing(false);
            }}
            className="pointer-events-none block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />

          {/* 极轻上下边缘暗角，仅保证角落胶囊与播放钮清晰，不遮挡视频主体 */}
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
                  <span className="animate-pulse-dot h-1.5 w-1.5 rounded-full bg-positive" />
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
                ? 'border-white/25 bg-[rgba(14,21,37,0.72)] text-white group-hover:border-iris group-hover:bg-iris'
                : 'border-white/90 bg-white/95 text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-white'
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
