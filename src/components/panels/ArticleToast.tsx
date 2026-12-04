import { ArrowRight, BookOpen } from 'lucide-react';
import { heroPanels } from '../../content';

export default function ArticleToast() {
  const p = heroPanels.toast;
  return (
    <a
      href={p.link.href}
      className="glass group flex items-center gap-3 rounded-panel px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/90"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-iris-tint text-iris">
        <BookOpen size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-ink">{p.title}</span>
          <span className="font-mono text-[11px] text-muted tnum">{p.date}</span>
        </div>
        <p className="m-0 mt-0.5 truncate text-[13px] text-ink-soft transition-colors group-hover:text-ink" title={p.text}>
          {p.text}
        </p>
      </div>
      <span className="ml-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold text-iris">
        {p.link.label}
        <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}
