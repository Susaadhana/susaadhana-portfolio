import { motion } from 'framer-motion';
import { Milestone } from 'lucide-react';
import useApi from '../lib/useApi.js';
export default function Journey() {
  const { status, data } = useApi('/api/journey', json => json.journey || []);
  return <section id="journey" className="content-section"><motion.div className="section-inner" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><p className="section-eyebrow">Journey</p><h2 className="section-title">A little further <em>every day.</em></h2>{status === 'loading' && <p className="muted">Loading journey…</p>}{status === 'error' && <p className="muted">Journey entries could not be loaded.</p>}{status === 'ready' && (!data || !data.length) && <p className="muted">The next chapter is still being written.</p>}<div className="journey-list">{(data || []).map(item => <article className="glass journey-card" key={item.id}><span className="journey-icon"><Milestone size={18}/></span><div><div className="section-eyebrow">{item.event_date}</div><h3>{item.title}</h3>{item.organization && <p className="journey-org">{item.organization}</p>}<p className="muted">{item.description}</p></div></article>)}</div></motion.div></section>;
}
