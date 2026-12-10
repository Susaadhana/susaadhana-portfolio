import { motion } from 'framer-motion';
import { GraduationCap, Heart, Target, Sparkles, Briefcase, Code2, Mail } from 'lucide-react';
import useApi from '../lib/useApi.js';

const reveal = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

function Card({ icon: Icon, title, children, className = '' }) {
  return (
    <motion.div variants={reveal} className={`glass about-card ${className}`}>
      <header className="about-card-head">
        <Icon size={18} aria-hidden="true" />
        <h3>{title}</h3>
      </header>
      {children}
    </motion.div>
  );
}

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="kv">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export default function About() {
  const { status, data } = useApi('/api/profile', (json) => json.profile);
  const p = data;

  return (
    <section id="about" className="content-section">
      <motion.div
        className="section-inner"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={{ show: { transition: { staggerChildren: 0.12 } } }}
      >
        <motion.p variants={reveal} className="section-eyebrow">About</motion.p>
        <motion.h2 variants={reveal} className="section-title">Curiosity is my starting point.</motion.h2>

        {status === 'loading' && <p className="muted">Loading…</p>}
        {status === 'error' && <p className="muted">This section couldn&apos;t load right now. Please refresh.</p>}

        {status === 'ready' && !p && <p className="muted">Profile details will appear here soon.</p>}

        {status === 'ready' && p && (
          <div className="about-grid">
            <motion.div variants={reveal} className="about-lead">
              <p className="about-text">{p.about_text}</p>
              {p.career_goal && (
                <p className="about-goal">
                  <Target size={16} aria-hidden="true" /> {p.career_goal}
                </p>
              )}
              <div className="about-links">
                {p.email && (
                  <a href={`mailto:${p.email}`} className="icon-link"><Mail size={16} /> Email</a>
                )}
                {p.github_url && (
                  <a href={p.github_url} target="_blank" rel="noreferrer" className="icon-link"><Code2 size={16} /> GitHub</a>
                )}
                {p.linkedin_url && (
                  <a href={p.linkedin_url} target="_blank" rel="noreferrer" className="icon-link"><Briefcase size={16} /> LinkedIn</a>
                )}
              </div>
            </motion.div>

            <Card icon={GraduationCap} title="Academic background" className="about-academic">
              <dl className="kv-list">
                <Row label="College" value={p.college} />
                <Row label="Degree" value={p.degree} />
                <Row label="Branch" value={p.branch} />
                <Row label="Year" value={[p.year_of_study, p.semester].filter(Boolean).join(' · ')} />
                <Row label="Current CGPA" value={p.current_cgpa} />
                <Row label="Expected graduation" value={p.expected_graduation} />
                <Row label="10th standard" value={p.tenth_score} />
                <Row label="12th / Diploma" value={p.twelfth_score} />
              </dl>
            </Card>

            <Card icon={Sparkles} title="Interests">
              <ul className="chip-list">
                {p.interests.map((i) => <li key={i} className="chip">{i}</li>)}
              </ul>
            </Card>

            {p.activities.length > 0 && (
              <Card icon={Heart} title="Activities & learning">
                <ul className="bullet-list">
                  {p.activities.map((a) => <li key={a}>{a}</li>)}
                </ul>
              </Card>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}
