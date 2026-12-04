import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import type { VideoItem } from '../content';

interface VideoDialogProps {
  items: VideoItem[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

function getInitialRatio(item: VideoItem | null): number {
  if (!item) return 16 / 9;
  if (item.aspectRatio && item.aspectRatio > 0) return item.aspectRatio;
  return item.orientation === 'portrait' ? 9 / 16 : 16 / 9;
}

export default function VideoDialog({ items, activeIndex, onChangeIndex, onClose }: VideoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<string | null>('加载中…');
  const [ratio, setRatio] = useState<number>(() => getInitialRatio(items[activeIndex] ?? null));

  const item = items[activeIndex] ?? null;
  const hasMultiple = items.length > 1;
  const isPortrait = ratio < 1;

  const goPrev = () => {
    if (!hasMultiple) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    onChangeIndex((activeIndex + 1) % items.length);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog || !video) return;

    if (item) {
      setRatio(getInitialRatio(item));
      setStatus('加载中…');
      if (!dialog.open) {
        dialog.dataset.prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
      }
      video.src = item.src;
      video.load();
      const playPromise = video.play();
      if (playPromise) {
        playPromise.catch(() => setStatus('点击播放器开始播放'));
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [item]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const video = videoRef.current;
    if (!dialog || !video) return;

    const handleClose = () => {
      document.body.style.overflow = dialog.dataset.prevOverflow ?? '';
      video.pause();
      video.removeAttribute('src');
      video.load();
      onClose();
    };
    const handleCancel = (e: Event) => {
      e.preventDefault();
      dialog.close();
    };
    const handleBackdrop = (e: MouseEvent) => {
      if (e.target === dialog) dialog.close();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (!dialog.open || !hasMultiple) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdrop);
    window.addEventListener('keydown', handleKey);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdrop);
      window.removeEventListener('keydown', handleKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, activeIndex, items.length]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video && video.videoWidth > 0 && video.videoHeight > 0) {
      setRatio(video.videoWidth / video.videoHeight);
    }
  };

  // 根据视频真实宽高比动态计算容器尺寸：
  // 竖屏视频在移动端几乎铺满竖屏视野、在桌面端呈现修长竖屏画框；横屏视频自动宽屏展现，绝不把竖屏塞进横框。
  const verticalOffset = hasMultiple ? 144 : 108;
  const maxW = isPortrait ? '460px' : '1060px';
  const frameStyle: CSSProperties = {
    aspectRatio: `${ratio}`,
    width: `min(100%, ${maxW}, calc((100dvh - ${verticalOffset}px) * ${ratio}))`,
    maxHeight: `calc(100dvh - ${verticalOffset}px)`,
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="video-dialog-title"
      className="fixed inset-0 z-[100] m-0 h-[100dvh] w-full max-h-none max-w-none border-0 bg-[rgba(10,14,24,0.95)] p-0 text-canvas backdrop-blur-md backdrop:bg-transparent"
    >
      <div className="flex h-full w-full flex-col">
        {/* 顶部栏：移动端紧凑单行，留出最大竖屏观影空间 */}
        <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-white/[0.04] px-3 py-2.5 sm:gap-4 sm:px-7 sm:py-3">
          <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-g-lilac">
            {item?.index ?? ''}
          </span>
          <span id="video-dialog-title" className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-canvas sm:text-[14px]">
            {item?.title ?? ''}
          </span>
          {item && (
            <a
              href={item.src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 text-[11.5px] font-medium text-white/80 transition-colors hover:border-white/30 hover:bg-white/15 hover:text-white sm:px-3 sm:text-[12px]"
            >
              <span className="hidden sm:inline">原窗口打开</span>
              <span className="sm:hidden">原窗</span>
              <ExternalLink size={12} />
            </a>
          )}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="关闭视频"
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 text-[12px] font-medium text-white transition-colors hover:border-white/40 hover:bg-white/20 sm:px-3"
          >
            <X size={14} />
            <span className="hidden sm:inline">关闭</span>
          </button>
        </div>

        {/* 自适应播放舞台：竖屏竖放、横屏横放，移动端竖屏全幅沉浸 */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-2 py-2.5 sm:gap-4 sm:p-6">
          <div
            style={frameStyle}
            className="relative overflow-hidden rounded-[16px] border border-white/15 bg-black shadow-2xl transition-[width] duration-200 sm:rounded-[20px]"
          >
            <video
              ref={videoRef}
              className="block h-full w-full object-contain"
              controls
              playsInline
              preload="metadata"
              poster={item?.poster}
              onLoadedMetadata={handleLoadedMetadata}
              onPlaying={() => setStatus(null)}
              onWaiting={() => setStatus('缓冲中…')}
              onError={() => setStatus('加载失败，可点击右上角原窗口打开')}
            />
            {status && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30 px-4 text-center">
                <span className="rounded-full border border-white/15 bg-black/65 px-4 py-1.5 font-mono text-[11.5px] tracking-[0.06em] text-white/90 backdrop-blur-md">
                  {status}
                </span>
              </div>
            )}
          </div>

          {/* 多短片底部切换控制条 */}
          {hasMultiple && (
            <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-2 py-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="上一条作品"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-2 font-mono text-[11.5px] text-white/80 tnum">
                {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goNext}
                aria-label="下一条作品"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
