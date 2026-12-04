import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ExternalLink,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';

const SPEEDS = [2.0, 1.5, 1.25, 1.0, 0.75, 0.5];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export interface BiliPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  autoPlay?: boolean;
  compact?: boolean;
  enableShortcuts?: boolean;
  onNext?: () => void;
  onMetadata?: (info: { width: number; height: number; duration: number }) => void;
  onEnded?: () => void;
}

export default function BiliPlayer({
  src,
  poster,
  title,
  autoPlay = false,
  compact = false,
  enableShortcuts = false,
  onNext,
  onMetadata,
  onEnded,
}: BiliPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const hoveringBarRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [controlsVisible, setControlsVisible] = useState(true);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hoverPercent, setHoverPercent] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const supportsPiP = typeof document !== 'undefined' && 'pictureInPictureEnabled' in document && document.pictureInPictureEnabled;

  const flashToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1100);
  }, []);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (video && !video.paused && !hoveringBarRef.current) {
        setControlsVisible(false);
        setSpeedOpen(false);
        setVolumeOpen(false);
      }
    }, 2600);
  }, []);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  // 切换视频源时重置播放状态并按需自动播放
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    setErrorMsg(null);
    setBuffering(true);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setBufferedEnd(0);
    setControlsVisible(true);
    setSpeedOpen(false);

    video.src = src;
    video.playbackRate = speed;
    video.volume = volume;
    video.muted = muted;
    video.load();

    if (autoPlay) {
      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => {
          setBuffering(false);
          setPlaying(false);
        });
      }
    } else {
      setBuffering(false);
    }

    return () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, autoPlay]);

  // 同步全屏状态与定时清理
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || errorMsg) return;
    revealControls();
    if (video.paused) {
      const p = video.play();
      if (p) {
        p.catch(() => setPlaying(false));
      }
    } else {
      video.pause();
    }
  }, [errorMsg, revealControls]);

  const seekTo = useCallback((nextTime: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const clamped = Math.max(0, Math.min(video.duration, nextTime));
    video.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const seekBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
      seekTo(video.currentTime + delta);
      flashToast(delta > 0 ? `快进 +${delta}s` : `快退 ${delta}s`);
      revealControls();
    },
    [flashToast, revealControls, seekTo],
  );

  const changeVolume = useCallback(
    (nextVol: number, showToast = false) => {
      const video = videoRef.current;
      const clamped = Math.max(0, Math.min(1, nextVol));
      setVolume(clamped);
      const nextMuted = clamped === 0;
      setMuted(nextMuted);
      if (video) {
        video.volume = clamped;
        video.muted = nextMuted;
      }
      if (showToast) {
        flashToast(nextMuted ? '已静音' : `音量 ${Math.round(clamped * 100)}%`);
      }
    },
    [flashToast],
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = !muted;
    setMuted(next);
    video.muted = next;
    if (!next && volume === 0) {
      setVolume(0.6);
      video.volume = 0.6;
    }
    flashToast(next ? '已静音' : `音量 ${Math.round((volume === 0 ? 0.6 : volume) * 100)}%`);
  }, [flashToast, muted, volume]);

  const applySpeed = useCallback(
    (nextSpeed: number) => {
      const video = videoRef.current;
      setSpeed(nextSpeed);
      setSpeedOpen(false);
      if (video) video.playbackRate = nextSpeed;
      flashToast(`倍速 ${nextSpeed}x`);
    },
    [flashToast],
  );

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!container) return;
    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      if (video?.webkitEnterFullscreen) {
        try {
          video.webkitEnterFullscreen();
        } catch {
          // 忽略全屏拒绝
        }
      }
    }
  }, []);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !supportsPiP) return;
    try {
      if (document.pictureInPictureElement === video) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // 忽略画中画异常
    }
  }, [supportsPiP]);

  // B站经典键盘快捷键
  useEffect(() => {
    if (!enableShortcuts) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      switch (e.key) {
        case ' ':
        case 'k':
        case 'K':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          seekBy(-5);
          break;
        case 'ArrowRight':
          e.preventDefault();
          seekBy(5);
          break;
        case 'ArrowUp':
          e.preventDefault();
          changeVolume(volume + 0.1, true);
          break;
        case 'ArrowDown':
          e.preventDefault();
          changeVolume(volume - 0.1, true);
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          toggleMute();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          void toggleFullscreen();
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [changeVolume, enableShortcuts, seekBy, toggleFullscreen, toggleMute, togglePlay, volume]);

  const calcPercentFromClientX = (clientX: number): number => {
    const bar = progressRef.current;
    if (!bar) return 0;
    const rect = bar.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handleProgressPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    const p = calcPercentFromClientX(e.clientX);
    setHoverPercent(p);
    if (duration > 0) seekTo(p * duration);
  };

  const handleProgressPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = calcPercentFromClientX(e.clientX);
    setHoverPercent(p);
    if (dragging && duration > 0) {
      seekTo(p * duration);
    }
  };

  const handleProgressPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.stopPropagation();
    setDragging(false);
    const p = calcPercentFromClientX(e.clientX);
    if (duration > 0) seekTo(p * duration);
  };

  const updateBuffered = () => {
    const video = videoRef.current;
    if (!video || !video.buffered.length || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const end = video.buffered.end(video.buffered.length - 1);
    setBufferedEnd(Math.min(1, end / video.duration));
  };

  const playedPercent = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const hoverTimeLabel = hoverPercent !== null && duration > 0 ? formatTime(hoverPercent * duration) : null;

  return (
    <div
      ref={containerRef}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        if (playing) {
          setControlsVisible(false);
          setSpeedOpen(false);
          setVolumeOpen(false);
        }
      }}
      className="group/bili relative h-full w-full select-none overflow-hidden bg-black text-white"
    >
      <video
        ref={videoRef}
        className="block h-full w-full object-contain"
        playsInline
        preload={autoPlay ? 'auto' : 'metadata'}
        poster={poster}
        aria-label={title ? `${title} 播放器` : '视频播放器'}
        onClick={(e) => {
          e.stopPropagation();
          setSpeedOpen(false);
          setVolumeOpen(false);
          togglePlay();
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          void toggleFullscreen();
        }}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          setDuration(Number.isFinite(v.duration) ? v.duration : 0);
          if (v.videoWidth > 0 && v.videoHeight > 0) {
            onMetadata?.({ width: v.videoWidth, height: v.videoHeight, duration: v.duration });
          }
          updateBuffered();
        }}
        onTimeUpdate={(e) => {
          if (!dragging) setCurrentTime(e.currentTarget.currentTime);
        }}
        onProgress={updateBuffered}
        onPlaying={() => {
          setPlaying(true);
          setBuffering(false);
          setErrorMsg(null);
          scheduleHide();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onWaiting={() => setBuffering(true)}
        onCanPlay={() => setBuffering(false)}
        onEnded={() => {
          setPlaying(false);
          setControlsVisible(true);
          onEnded?.();
        }}
        onError={() => {
          setBuffering(false);
          setPlaying(false);
          setControlsVisible(true);
          setErrorMsg('视频加载受阻，可点击下方在新窗口播放');
        }}
      />

      {/* 居中/瞬态快捷键提示 Toast（B站风半透黑底胶囊） */}
      {toast && (
        <div className="pointer-events-none absolute left-1/2 top-12 z-20 -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-3.5 py-1.5 font-mono text-[12px] font-medium text-white shadow-lg backdrop-blur-md">
          {toast}
        </div>
      )}

      {/* 缓冲加载圈（B站粉蓝点缀） */}
      {buffering && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/20">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/65 px-4 py-2 text-[12px] text-white/90 backdrop-blur-md">
            <Loader2 size={15} className="animate-spin text-[#00AEEC]" />
            <span>缓冲中…</span>
          </div>
        </div>
      )}

      {/* 加载错误友好兜底 */}
      {errorMsg && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/65 px-5 text-center backdrop-blur-sm">
          <p className="m-0 text-[13px] text-white/85">{errorMsg}</p>
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#00AEEC] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#19B9F3]"
          >
            原窗口打开
            <ExternalLink size={13} />
          </a>
        </div>
      )}

      {/* 暂停态居中精致大播放钮 */}
      {!playing && !buffering && !errorMsg && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          aria-label="播放视频"
          className="absolute left-1/2 top-1/2 z-10 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/25 bg-[rgba(14,21,37,0.68)] text-white shadow-2xl backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#00AEEC] hover:bg-[#00AEEC]"
        >
          <Play size={22} className="ml-0.5 fill-current" />
        </button>
      )}

      {/* Bilibili 风格底部双层渐隐控制栏 */}
      <div
        onMouseEnter={() => {
          hoveringBarRef.current = true;
          setControlsVisible(true);
        }}
        onMouseLeave={() => {
          hoveringBarRef.current = false;
          scheduleHide();
        }}
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[rgba(0,0,0,0.88)] via-[rgba(0,0,0,0.48)] to-transparent px-3 pb-2.5 pt-8 transition-opacity duration-200 sm:px-4 sm:pb-3 ${
          controlsVisible || dragging ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* 上层：B站标志性三层进度条（底轨 / 缓冲轨 / 哔哩蓝已播轨 + 悬浮时间预览） */}
        <div
          ref={progressRef}
          role="slider"
          aria-label="播放进度"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onPointerDown={handleProgressPointerDown}
          onPointerMove={handleProgressPointerMove}
          onPointerUp={handleProgressPointerUp}
          onPointerLeave={() => {
            if (!dragging) setHoverPercent(null);
          }}
          className="group/bar relative flex h-5 w-full cursor-pointer touch-none items-center"
        >
          {/* 悬浮时间预览气泡 */}
          {hoverTimeLabel && hoverPercent !== null && (
            <span
              style={{ left: `${Math.min(94, Math.max(6, hoverPercent * 100))}%` }}
              className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded-[6px] bg-black/80 px-2 py-0.5 font-mono text-[11px] font-medium text-white shadow-md backdrop-blur-sm tnum"
            >
              {hoverTimeLabel}
            </span>
          )}

          <div className="relative h-[3px] w-full rounded-full bg-white/25 transition-[height] duration-150 group-hover/bar:h-[5px]">
            {/* 缓冲进度条 */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/40 transition-[width] duration-200"
              style={{ width: `${bufferedEnd * 100}%` }}
            />
            {/* 哔哩蓝已播进度条 */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#00AEEC]"
              style={{ width: `${playedPercent * 100}%` }}
            />
            {/* 拖拽圆点 */}
            <span
              style={{ left: `${playedPercent * 100}%` }}
              className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#00AEEC] bg-white shadow transition-transform duration-150 ${
                dragging ? 'scale-110' : 'scale-0 group-hover/bar:scale-100'
              }`}
            />
          </div>
        </div>

        {/* 下层：经典 B 站左右功能键 */}
        <div className="mt-0.5 flex items-center justify-between gap-2">
          {/* 左侧：播放/暂停 + 下一集 + 时间码 */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? '暂停' : '播放'}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/95 transition-colors hover:bg-white/15 hover:text-[#00AEEC]"
            >
              {playing ? <Pause size={17} className="fill-current" /> : <Play size={17} className="ml-0.5 fill-current" />}
            </button>

            {onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="下一条作品"
                title="下一条"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-[#00AEEC]"
              >
                <SkipForward size={16} />
              </button>
            )}

            <span className="font-mono text-[11.5px] text-white/90 tnum sm:text-[12px]">
              {formatTime(currentTime)}
              <span className="mx-1 text-white/45">/</span>
              <span className="text-white/65">{formatTime(duration)}</span>
            </span>
          </div>

          {/* 右侧：倍速 + 竖向音量 + 画中画 + 全屏 */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* 倍速切换 */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setSpeedOpen((v) => !v);
                  setVolumeOpen(false);
                }}
                className={`h-7 cursor-pointer rounded-full px-2 font-mono text-[11.5px] font-medium transition-colors hover:bg-white/15 ${
                  speed !== 1.0 ? 'text-[#00AEEC]' : 'text-white/90'
                }`}
              >
                {speed === 1.0 ? '倍速' : `${speed}x`}
              </button>

              {speedOpen && (
                <div className="absolute bottom-10 left-1/2 z-30 flex -translate-x-1/2 flex-col overflow-hidden rounded-[10px] border border-white/15 bg-[rgba(18,22,32,0.94)] py-1 shadow-2xl backdrop-blur-md">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => applySpeed(s)}
                      className={`w-16 cursor-pointer px-3 py-1.5 text-center font-mono text-[12px] transition-colors hover:bg-white/10 ${
                        speed === s ? 'font-semibold text-[#00AEEC]' : 'text-white/85'
                      }`}
                    >
                      {s % 1 === 0 ? `${s.toFixed(1)}x` : `${s}x`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 音量控制：桌面悬停竖向滑杆，移动一键静音 */}
            <div
              className="relative"
              onMouseEnter={() => setVolumeOpen(true)}
              onMouseLeave={() => setVolumeOpen(false)}
            >
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted || volume === 0 ? '取消静音' : '静音'}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-[#00AEEC]"
              >
                {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>

              {volumeOpen && (
                <div className="absolute bottom-9 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-2 rounded-[10px] border border-white/15 bg-[rgba(18,22,32,0.94)] px-2.5 py-2.5 shadow-2xl backdrop-blur-md sm:flex">
                  <span className="font-mono text-[10.5px] text-white/80 tnum">
                    {muted ? 0 : Math.round(volume * 100)}
                  </span>
                  <div
                    role="slider"
                    aria-label="音量"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={muted ? 0 : Math.round(volume * 100)}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const next = 1 - (e.clientY - rect.top) / rect.height;
                      changeVolume(next);
                    }}
                    className="relative h-20 w-1.5 cursor-pointer rounded-full bg-white/25"
                  >
                    <div
                      className="absolute inset-x-0 bottom-0 rounded-full bg-[#00AEEC]"
                      style={{ height: `${(muted ? 0 : volume) * 100}%` }}
                    />
                    <span
                      style={{ bottom: `${(muted ? 0 : volume) * 100}%` }}
                      className="absolute left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-white shadow"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 画中画 */}
            {supportsPiP && !compact && (
              <button
                type="button"
                onClick={() => void togglePiP()}
                aria-label="画中画"
                title="画中画"
                className="hidden h-8 w-8 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-[#00AEEC] sm:grid"
              >
                <PictureInPicture2 size={15} />
              </button>
            )}

            {/* 全屏 */}
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? '退出全屏' : '全屏'}
              title={isFullscreen ? '退出全屏' : '全屏'}
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-[#00AEEC]"
            >
              {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
