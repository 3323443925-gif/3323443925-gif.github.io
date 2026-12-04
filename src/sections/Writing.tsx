import { motion } from 'motion/react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { articles, writing } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Writing() {
  return (
    <section id="writing" className="py-[84px] md:py-28">
      <div className="mx-auto grid max-w-container grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="lg:col-span-4"
        >
          <p className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-iris">
            {writing.eyebrow}
          </p>
          <h2 className="text-balance mt-3 font-display text-[clamp(30px,4vw,50px)] font-semibold leading-[1.1] tracking-[-0.024em] text-ink">
            {writing.h2}
          </h2>
          <p className="text-pretty m-0 mt-4 text-[16px] leading-[1.7] text-ink-soft">{writing.text}</p>
        </motion.div>

        <div className="flex flex-col gap-4 lg:col-span-8">
          {articles.map((article, i) => (
            <motion.a
              key={article.slug}
              href={`/writing/${article.slug}/`}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.55, delay: i * 0.05, ease: ENTRANCE }}
              className="group block rounded-panel border border-line bg-surface p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D7D1C8] hover:shadow-lift sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-muted">
                    <span className="tnum">{article.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      {article.minutes} 分钟阅读
                    </span>
                  </div>

                  <h3 className="m-0 mt-2.5 font-display text-[19px] font-semibold leading-[1.35] tracking-[-0.015em] text-ink transition-colors group-hover:text-iris sm:text-[21px]">
                    {article.title}
                  </h3>

                  <p className="m-0 mt-2 text-[15px] leading-[1.68] text-ink-soft">{article.summary}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-line/80 bg-canvas px-2.5 py-0.5 text-[11.5px] font-medium text-ink-soft"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-canvas text-ink-soft transition-all duration-200 group-hover:border-ink group-hover:bg-ink group-hover:text-white"
                >
                  <ArrowUpRight
                    size={17}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
