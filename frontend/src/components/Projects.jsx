import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Code2, Folder } from 'lucide-react';
import useApi from '../lib/useApi.js';

function ProjectCard({ project, index }) {
  const ref = useRef(null);

  // Lavender light follows the cursor across the card.
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <motion.article
      ref={ref}
      className="glass project-card"
      onPointerMove={onMove}
      variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] } } }}
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
    >
      <div className="project-preview" aria-hidden="true">
        <span className="project-initial">{project.title.charAt(0)}</span>
        <Folder size={20} className="project-preview-icon" />
      </div>

      <div className="project-body">
        <div className="project-top">
          <h3>{project.title}</h3>
          {project.status && <span className="status-pill">{project.status}</span>}
        </div>
        <p className="project-desc">{project.description}</p>

        {project.technologies.length > 0 && (
          <ul className="chip-list small">
            {project.technologies.map((t) => <li key={t} className="chip">{t}</li>)}
          </ul>
        )}

        {(project.github_url || project.live_url) && (
          <div className="project-links">
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noreferrer" className="icon-link">
                <Code2 size={15} /> Source
              </a>
            )}
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="icon-link">
                <ExternalLink size={15} /> Live demo
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const { status, data } = useApi('/api/projects', (json) => json.projects);
  const projects = data ?? [];

  return (
    <section id="projects" className="content-section">
      <motion.div
        className="section-inner"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        variants={{ show: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.p variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} className="section-eyebrow">Projects</motion.p>
        <motion.h2 variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} className="section-title">
          Things I&apos;ve built so far.
        </motion.h2>

        {status === 'loading' && <p className="muted">Loading projects…</p>}
        {status === 'error' && <p className="muted">Projects couldn&apos;t load right now. Please refresh.</p>}
        {status === 'ready' && projects.length === 0 && <p className="muted">Projects will appear here soon.</p>}

        {status === 'ready' && projects.length > 0 && (
          <div className="projects-grid">
            {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
          </div>
        )}
      </motion.div>
    </section>
  );
}
