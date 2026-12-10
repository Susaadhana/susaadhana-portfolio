import { motion } from 'framer-motion';
import { Code2, Layout, Database, Wrench, Cpu, Server } from 'lucide-react';
import useApi from '../lib/useApi.js';

const ICONS = {
  'Programming Languages': Code2,
  'Frontend Development': Layout,
  'Backend Development': Server,
  Databases: Database,
  'Development Tools': Wrench,
  'Core Computer Science': Cpu,
};

export default function Skills() {
  const { status, data } = useApi('/api/skills', (json) => json.categories);
  const categories = data ?? [];

  return (
    <section id="skills" className="content-section">
      <motion.div
        className="section-inner"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={{ show: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.p variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} className="section-eyebrow">Skills</motion.p>
        <motion.h2 variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} className="section-title">
          Tools I think with.
        </motion.h2>

        {status === 'loading' && <p className="muted">Loading skills…</p>}
        {status === 'error' && <p className="muted">Skills couldn&apos;t load right now. Please refresh.</p>}
        {status === 'ready' && categories.length === 0 && <p className="muted">Skills will appear here soon.</p>}

        {status === 'ready' && categories.length > 0 && (
          <div className="skills-grid">
            {categories.map((cat) => {
              const Icon = ICONS[cat.name] ?? Cpu;
              return (
                <motion.article
                  key={cat.name}
                  className="glass skill-card"
                  variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }}
                  whileHover={{ y: -6 }}
                >
                  <div className="skill-card-head">
                    <span className="skill-icon"><Icon size={18} aria-hidden="true" /></span>
                    <h3>{cat.name}</h3>
                  </div>
                  <ul className="chip-list">
                    {cat.skills.map((s) => (
                      <li key={s.id} className="chip" title={s.note || undefined}>
                        {s.name}
                        {s.note && <span className="chip-note"> · {s.note}</span>}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>
        )}
      </motion.div>
    </section>
  );
}
