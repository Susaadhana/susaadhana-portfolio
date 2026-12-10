import { motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';

const NAME_LINES = ['Susaadhana', 'Adigopula'];

export default function Hero({ visible }) {
  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const state = visible ? 'show' : 'hide';

  return (
    <section id="home" className="hero">
      <div className="hero-inner">
        <motion.p
          className="eyebrow"
          initial="hide"
          animate={state}
          variants={{ hide: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.1, duration: 1 } } }}
        >
          SUSAADHANA — A Universe of Ideas
        </motion.p>

        <h1 className="hero-name">
          {NAME_LINES.map((line, li) => (
            <span className="mask" key={line}>
              <motion.span
                className="mask-inner"
                initial="hide"
                animate={state}
                variants={{
                  hide: { y: '110%' },
                  show: { y: 0, transition: { delay: 0.15 + li * 0.14, duration: 1.1, ease: [0.22, 1, 0.36, 1] } },
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          initial="hide"
          animate={state}
          variants={{ hide: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { delay: 0.7, duration: 0.9 } } }}
        >
          <p className="hero-role">
            Aspiring Software Engineer
            <span className="role-sub">CSE Student | Creative Thinker</span>
          </p>
          <p className="hero-intro">
            Exploring technology, creating meaningful experiences and transforming ideas into practical solutions.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary" onClick={() => go('projects')}>
              Explore My Work <ArrowRight size={16} />
            </button>
            <button className="btn btn-ghost" onClick={() => go('contact')}>
              <Mail size={16} /> Let&apos;s Connect
            </button>
          </div>
        </motion.div>
      </div>
      <motion.div
        className="scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 0.7 : 0 }}
        transition={{ delay: 1.6, duration: 1 }}
        aria-hidden="true"
      >
        <span />
      </motion.div>
    </section>
  );
}
