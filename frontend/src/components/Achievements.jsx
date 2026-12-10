import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, ExternalLink, X, FileText, Image as ImageIcon } from 'lucide-react';
import useApi from '../lib/useApi.js';

export default function Achievements() {
  const { status, data } = useApi('/api/achievements', json => json.achievements || []);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return undefined;
    const onKey = event => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const certificate = selected?.certificate_file_url || selected?.credential_url || '';
  const isPdf = /\\.pdf(?:$|\\?)/i.test(certificate);

  return <>
    <section id="achievements" className="content-section">
      <motion.div className="section-inner" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <p className="section-eyebrow">Achievements</p>
        <h2 className="section-title">Milestones worth <em>remembering.</em></h2>
        {status === 'loading' && <p className="muted">Loading achievements…</p>}
        {status === 'error' && <p className="muted">Achievements could not be loaded.</p>}
        {status === 'ready' && (!data || !data.length) && <p className="muted">Good things are in progress. Check back soon.</p>}
        <div className="achievement-grid">
          {(data || []).map(item => {
            const hasCertificate = Boolean(item.certificate_file_url || item.credential_url);
            return <article className={`glass achievement-card ${hasCertificate ? 'achievement-clickable' : ''}`} key={item.id}>
              <span className="achievement-icon"><Award size={20}/></span>
              <div className="section-eyebrow">{item.achievement_date}</div>
              <h3>{item.title}</h3>
              {item.issuer && <p className="journey-org">{item.issuer}</p>}
              <p className="muted">{item.description}</p>
              {hasCertificate && <button className="icon-link certificate-open" type="button" onClick={() => setSelected(item)}>
                <FileText size={14}/> View certificate <ExternalLink size={14}/>
              </button>}
            </article>;
          })}
        </div>
      </motion.div>
    </section>

    <AnimatePresence>
      {selected && <motion.div className="certificate-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}>
        <motion.section className="certificate-dialog" role="dialog" aria-modal="true" aria-label={`${selected.title} certificate`} initial={{ y: 18, scale: .98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: .98 }}>
          <header className="certificate-dialog-head">
            <div><p className="section-eyebrow">CERTIFICATE / CREDENTIAL</p><h2>{selected.title}</h2><p className="muted">{selected.issuer}</p></div>
            <button className="certificate-close" type="button" aria-label="Close certificate" onClick={() => setSelected(null)}><X size={20}/></button>
          </header>
          <div className="certificate-viewer">
            {isPdf ? <iframe title={`${selected.title} certificate`} src={certificate}/> :
              <img src={certificate} alt={`${selected.title} certificate`} />}
          </div>
          <footer className="certificate-dialog-foot">
            {certificate && <a className="icon-link" href={certificate} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Open in new tab</a>}
            <button className="icon-link" type="button" onClick={() => setSelected(null)}>Close</button>
          </footer>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
  </>;
}
