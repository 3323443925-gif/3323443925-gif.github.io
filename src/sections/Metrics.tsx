import { motion } from 'motion/react';
import { capabilities } from '../content';

const ENTRANCE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function Metrics() {
  return (
    <section aria-label="能力坐标" className="py-8 md:py-12">
      <div className="mx-auto max-w-container px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.65, ease: ENTRANCE }}
          className="border-y border-line py-9 md:py-11"
        >
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-line">
            {capabilities.map((item, i) => (
              <div
                key={item.num}
                className={`min-w-0 lg:px-7 ${i === 0 ? 'lg:pl-0' : ''} ${
                  i === capabilities.length - 1 ? 'lg:pr-0' : ''
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-muted">
                  <span className="text-iris tnum">{item.num}</span>
                  <span aria-hidden="true">/</span>
                  <span>{item.eyebrow}</span>
                </div>
                <p className="m-0 mt-2.5 font-display text-[20px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {item.title}
                </p>
                <p className="m-0 mt-1.5 text-[13.5px] leading-[1.6] text-muted">{item.note}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
