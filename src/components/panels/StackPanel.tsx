import { heroPanels } from '../../content';

export default function StackPanel() {
  const p = heroPanels.stack;
  return (
    <div className="glass rounded-panel px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-muted">
            {p.label}
          </span>
          <span className="font-display text-[20px] font-semibold leading-none tracking-[-0.02em] text-ink">
            {p.value}
          </span>
        </div>
        <span className="rounded-full bg-iris-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-iris">{p.chip}</span>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {p.items.map((item) => (
          <span
            key={item}
            className="rounded-full border border-ink/[0.06] bg-white/75 px-2.5 py-0.5 text-[11.5px] font-medium text-ink-soft"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
