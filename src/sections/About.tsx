import { motion } from 'motion/react';
import { ExternalLink } from 'lucide-react';
import { about, site } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function About() {
  return (
    <section id="about" className="py-[84px] md:py-28">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="max-w-[640px]"
        >
          <p className="m-0 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-iris">
            {about.eyebrow}
          </p>
          <h2 className="text-balance mt-3 font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.1] tracking-[-0.024em] text-ink">
            {about.h2}
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, ease: ENTRANCE }}
            className="relative overflow-hidden rounded-frame border border-line bg-surface p-6 shadow-card md:p-8"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{ background: 'linear-gradient(90deg, #FF9E7A, #B39DFF, #8FD3FF)' }}
            />
            <div
              className="grid h-14 w-14 place-items-center rounded-[15px] font-display text-[21px] font-semibold text-white shadow-card"
              style={{ background: 'linear-gradient(135deg, #FF9E7A, #B39DFF, #8FD3FF)' }}
              aria-hidden="true"
            >
              {site.monogram}
            </div>
            <h3 className="m-0 mt-5 font-display text-[21px] font-semibold tracking-[-0.015em] text-ink">
              {site.name}
            </h3>
            <p className="m-0 mt-1 text-[14px] text-muted">{site.role}</p>
            <dl className="m-0 mt-6">
              {about.profile.facts.map((fact, idx) => (
                <div
                  key={fact.dt}
                  className={`flex items-center justify-between gap-4 py-2.5 ${
                    idx < about.profile.facts.length - 1 ? 'border-b border-line/70' : ''
                  }`}
                >
                  <dt className="text-[13px] text-muted">{fact.dt}</dt>
                  <dd className="m-0 text-right text-[14px] font-medium text-ink">
                    {fact.href ? (
                      <a
                        href={fact.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-iris hover:underline"
                      >
                        {fact.dd}
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      fact.dd
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, delay: 0.05, ease: ENTRANCE }}
            className="rounded-frame border border-line bg-surface p-6 shadow-card md:p-8"
          >
            <h3 className="m-0 font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">
              技能组
            </h3>
            <dl className="m-0 mt-6 flex flex-col gap-4">
              {about.skills.map((skill) => (
                <div key={skill.dt} className="flex items-start gap-4">
                  <dt className="w-[68px] shrink-0 pt-0.5 font-mono text-[12px] tracking-[0.04em] text-muted">
                    {skill.dt}
                  </dt>
                  <dd className="m-0 min-w-0 text-[14.5px] leading-[1.65] text-ink-soft">{skill.dd}</dd>
                </div>
              ))}
            </dl>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, delay: 0.1, ease: ENTRANCE }}
            className="rounded-frame border border-line bg-surface p-6 shadow-card md:p-8"
          >
            <h3 className="m-0 font-display text-[21px] font-semibold leading-[1.25] tracking-[-0.015em] text-ink">
              学习路径
            </h3>
            <ol className="relative m-0 mt-6 flex list-none flex-col gap-5 p-0 pl-6">
              <span className="absolute bottom-2 left-[3px] top-2 w-px bg-line" aria-hidden="true" />
              {about.timeline.map((item) => (
                <li key={item.time} className="relative">
                  <span className="absolute -left-6 top-1.5 h-2 w-2 rounded-full bg-iris" aria-hidden="true" />
                  <span className="font-mono text-[11.5px] tracking-[0.04em] text-muted">{item.time}</span>
                  <p className="m-0 mt-1 text-[15px] font-semibold text-ink">{item.title}</p>
                  <p className="m-0 mt-1 text-[13.5px] leading-[1.68] text-ink-soft">{item.text}</p>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
