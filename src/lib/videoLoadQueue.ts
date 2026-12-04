// 全局视频元数据加载限流队列：
// 未点开播放时最多仅允许 2 条剪辑作品卡片并行拉取首帧 metadata，
// 避免 10 个 MP4 同时抢占首屏带宽与浏览器连接池。

type Task = () => void;

const MAX_CONCURRENT = 2;
let activeCount = 0;
const pending: Task[] = [];

function pump() {
  while (activeCount < MAX_CONCURRENT && pending.length > 0) {
    const next = pending.shift();
    if (!next) break;
    activeCount += 1;
    next();
  }
}

export function acquireVideoSlot(onGrant: (release: () => void) => void): () => void {
  let granted = false;
  let released = false;
  let cancelled = false;

  const release = () => {
    if (released) return;
    released = true;
    if (granted) {
      activeCount = Math.max(0, activeCount - 1);
      pump();
    }
  };

  const task: Task = () => {
    if (cancelled) {
      activeCount = Math.max(0, activeCount - 1);
      pump();
      return;
    }
    granted = true;
    onGrant(release);
  };

  pending.push(task);
  pump();

  return () => {
    cancelled = true;
    if (granted) {
      release();
    } else {
      const idx = pending.indexOf(task);
      if (idx >= 0) pending.splice(idx, 1);
    }
  };
}
