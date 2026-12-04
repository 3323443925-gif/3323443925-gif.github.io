import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import BiliPlayer from './BiliPlayer';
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
    if (!dialog) return;

    if (item) {
      setRatio(getInitialRatio(item));
      if (!dialog.open) {
        dialog.dataset.prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [item]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      document.body.style.overflow = dialog.dataset.prevOverflow ?? '';
      onClose();
    };
    const handleCancel = (e: Event) => {
      e.preventDefault();
      dialog.close();
    };
    const handleBackdrop = (e: MouseEvent) => {
      if (e.target === dialog) dialog.close();
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdrop);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdrop);
    };
  }, [onClose]);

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
      className="fixed inset-0 z-[100] m-0 h-[100dvh] w-full max-h-none max-w-none border-0 bg-[rgba(10,13,20,0.95)] p-0 text-canvas backdrop-blur-md backdrop:bg-transparent"
    >
      <div className="flex h-full w-full flex-col">
        {/* 顶部信息栏：B站风轻标 + 单行适配移动端 */}
        <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-[#141822]/90 px-3 py-2.5 sm:gap-3.5 sm:px-7 sm:py-3">
          <span className="shrink-0 rounded-full bg-[#FB7299]/20 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#FF85A7] ring-1 ring-[#FB7299]/30">
            {item?.index ?? ''}
          </span>
          <span
            id="video-dialog-title"
            className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-canvas sm:text-[14.5px]"
          >
            {item?.title ?? ''}
          </span>
          {item && (
            <a
              href={item.src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2.5 text-[11.5px] font-medium text-white/80 transition-colors hover:border-[#00AEEC]/60 hover:bg-[#00AEEC]/15 hover:text-white sm:px-3 sm:text-[12px]"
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

        {/* 自适应播放舞台：竖屏竖放、横屏横放，仅在弹窗打开时挂载 BiliPlayer，关闭即刻断开连接 */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-2 py-2.5 sm:gap-4 sm:p-6">
          <div
            style={frameStyle}
            className="relative overflow-hidden rounded-[16px] border border-white/15 bg-black shadow-2xl transition-[width] duration-200 sm:rounded-[20px]"
          >
            {item && (
              <BiliPlayer
                key={item.src}
                src={item.src}
                poster={item.poster}
                title={item.title}
                autoPlay
                compact={isPortrait}
                enableShortcuts
                onNext={hasMultiple ? goNext : undefined}
                onMetadata={({ width, height }) => {
                  if (width > 0 && height > 0) {
                    setRatio(width / height);
                  }
                }}
              />
            )}
          </div>

          {hasMultiple && (
            <div className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-[#141822]/90 px-2 py-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="上一条作品"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-[#00AEEC]"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-2 font-mono text-[11.5px] text-white/85 tnum">
                {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goNext}
                aria-label="下一条作品"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-[#00AEEC]"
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
