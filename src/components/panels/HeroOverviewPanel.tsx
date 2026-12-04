import { ArrowUpRight, CircleCheck, CircleDot } from 'lucide-react';
import { heroPanels } from '../../content';

function Ring({ percent }: { percent: number }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  return (
    <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF9E7A" />
          <stop offset="1" stopColor="#B39DFF" />
        </linearGradient>
      </defs>
      <circle cx="29" cy="29" r={r} fill="none" stroke="#EEEAF6" strokeWidth="5.5" />
      <circle
        cx="29"
        cy="29"
        r={r}
        fill="none"
        stroke="url(#ring-grad)"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeDasharray={`${(percent / 100) * c} ${c}`}
        transform="rotate(-90 29 29)"
      />
      <text
        x="29"
        y="33.5"
        textAnchor="middle"
        fontFamily="'Instrument Sans Variable', system-ui, sans-serif"
        fontSize="13.5"
        fontWeight="600"
        fill="#0E1525"
      >
        {percent}%
      </text>
    </svg>
  );
}

export default function HeroOverviewPanel() {
  const p = heroPanels.overview;
  return (
    <div className="glass-strong rounded-panel p-5">
      <div className="flex items-center gap-2.5">
        <span className="h-2 w-2 rounded-full bg-positive" aria-hidden="true" />
        <span className="text-[14.5px] font-semibold text-ink">{p.title}</span>
        <span className="ml-auto rounded-full bg-iris-tint px-2.5 py-0.5 text-[11.5px] font-semibold text-iris">
          {p.chip}
        </span>
      </div>

      <div className="mt-3.5 flex items-center gap-3.5">
        <Ring percent={p.ring.percent} />
        <div className="min-w-0">
          <p className="m-0 text-[14.5px] font-semibold text-ink">{p.ring.label}</p>
          <p className="m-0 mt-0.5 text-[12.5px] text-muted">{p.ring.sub}</p>
        </div>
      </div>

      <div className="my-3.5 h-px bg-line/80" />

      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {p.rows.map((row) => (
          <li key={row.label}>
            <a
              href={row.href}
              className="group -mx-2 flex min-h-10 items-center gap-2.5 rounded-[12px] px-2 py-1.5 text-[13.5px] text-ink transition-colors duration-150 hover:bg-ink/[0.04]"
            >
              {row.icon === 'check' ? (
                <CircleCheck
                  size={15}
                  className={row.tone === 'positive' ? 'shrink-0 text-positive' : 'shrink-0 text-muted'}
                />
              ) : (
                <CircleDot size={15} className="shrink-0 text-caution" />
              )}
              <span className="min-w-0 flex-1 truncate font-medium transition-colors duration-150 group-hover:text-iris">
                {row.label}
              </span>
              <span className="hidden shrink-0 font-mono text-[11.5px] text-muted tnum sm:inline">{row.meta}</span>
              <span
                className={`shrink-0 whitespace-nowrap rounded-[6px] px-2 py-0.5 text-[11.5px] font-semibold ${
                  row.chip.tone === 'positive'
                    ? 'bg-positive-tint text-positive'
                    : row.chip.tone === 'iris'
                      ? 'bg-iris-tint text-iris'
                      : 'bg-caution-tint text-caution'
                }`}
              >
                {row.chip.label}
              </span>
              <ArrowUpRight
                size={13}
                className="hidden shrink-0 text-muted opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-iris group-hover:opacity-100 sm:inline"
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
