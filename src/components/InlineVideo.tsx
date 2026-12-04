import { useRef, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import CampusArchitectureCover from './CampusArchitectureCover';

interface Props {
  src: string;
  poster?: string;
  title: string;
  frame?: 'architecture' | 'browser';
}

export default function InlineVideo({ src, poster, title, frame }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const start = () => {
    const video = videoRef.current;
    if (!video) return;
    video.controls = true;
    setPlaying(true);
    const promise = video.play();
    if (promise) {
      promise.catch(() => window.open(src, '_blank', 'noopener'));
    }
  };

  const isArchitecture = frame === 'architecture';
  const isBrowser = frame === 'browser';

  const videoStage = (
    <div className="relative aspect-video overflow-hidden bg-ink">
      <video
        ref={videoRef}
        className={`h-full w-full object-contain ${isArchitecture && !playing ? 'opacity-0' : 'opacity-100'}`}
        poster={isArchitecture ? undefined : poster}
        preload="none"
        playsInline
        width={1280}
        height={720}
        aria-label={`${title} 演示视频`}
        onPlay={() => setPlaying(true)}
        onEnded={(event) => {
          event.currentTarget.controls = false;
          event.currentTarget.currentTime = 0;
          setPlaying(false);
        }}
      >
        <source src={src} type="video/mp4" />
        你的浏览器不支持视频播放，
        <a href={src} target="_blank" rel="noopener noreferrer">
          在新窗口打开视频
        </a>
        。
      </video>

      {/* 未播放态：高清矢量架构封面或精致暗角播放入口，不死遮文字 */}
      {!playing && (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 cursor-pointer border-0 bg-transparent p-0 text-left"
          aria-label={`播放 ${title} 演示视频`}
        >
          {isArchitecture ? (
            <>
              <CampusArchitectureCover />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(10,14,26,0.68)] via-transparent to-transparent transition-opacity duration-300 group-hover:from-[rgba(10,14,26,0.55)]"
              />
              <span className="absolute bottom-4 right-4 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/95 px-4 py-2.5 text-[13px] font-semibold text-ink shadow-lift backdrop-blur-md transition-all duration-200 group-hover:-translate-y-0.5 group-hover:bg-white sm:bottom-6 sm:right-6 sm:px-5 sm:py-3 sm:text-[14px]">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-white transition-colors group-hover:bg-iris">
                  <Play size={12} className="ml-0.5 fill-current" />
                </span>
                <span>播放演示录屏</span>
              </span>
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-b from-[rgba(14,21,37,0.12)] via-[rgba(14,21,37,0.22)] to-[rgba(14,21,37,0.58)] text-white transition-colors group-hover:via-[rgba(14,21,37,0.16)]">
              <span className="grid h-16 w-16 place-items-center rounded-full border border-white/30 bg-white/95 text-ink shadow-lift backdrop-blur-md transition-all duration-200 group-hover:scale-105 group-hover:bg-white">
                <Play size={20} className="ml-0.5 fill-current" />
              </span>
              <span className="rounded-full bg-ink/65 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.1em] text-white backdrop-blur-md">
                点击播放演示录屏
              </span>
            </div>
          )}
        </button>
      )}
    </div>
  );

  if (isBrowser) {
    return (
      <div className="overflow-hidden rounded-panel border border-line bg-surface shadow-panel">
        <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E6D5C8]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E5DEC9]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#C9E3D6]" />
          </span>
          <span className="ml-2 truncate rounded-full border border-line/80 bg-white px-3 py-0.5 font-mono text-[11px] text-muted">
            {title} · 系统演示
          </span>
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-muted transition-colors hover:text-iris"
          >
            原窗口
            <ExternalLink size={11} />
          </a>
        </div>
        {videoStage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-panel shadow-panel ring-1 ring-[rgba(14,21,37,0.08)]">
      {videoStage}
    </div>
  );
}
