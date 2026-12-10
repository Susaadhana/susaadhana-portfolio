import { motion } from 'framer-motion';
import { SkipForward } from 'lucide-react';

const NAME = 'Susaadhana Adigopula';

export default function Intro({ onSkip, reduced }) {
  return (
    <motion.div
      className="intro"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: 'easeInOut' }}
    >
      <h2 className="intro-name" aria-label={NAME}>
        {NAME.split('').map((ch, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            initial={{ opacity: 0, y: reduced ? 0 : 28, filter: reduced ? 'none' : 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: reduced ? 0.2 : 1.7 + i * 0.07, duration: reduced ? 0.4 : 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {ch === ' ' ? ' ' : ch}
          </motion.span>
        ))}
      </h2>
      <button className="skip-btn" onClick={onSkip}>
        Skip intro <SkipForward size={14} />
      </button>
    </motion.div>
  );
}
