import { motion } from 'framer-motion';
import { Milestone } from 'lucide-react';
import { journey } from '../data/portfolioData.js';
export default function Journey(){return <section id="journey" className="content-section"><motion.div className="section-inner" initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true}}>
  <p className="section-eyebrow">Journey</p><h2 className="section-title">A little further <em>every day.</em></h2>
  <div className="journey-list">{journey.map(item=><article className="glass journey-card" key={item.id}><span className="journey-icon"><Milestone size={18}/></span><div><div className="section-eyebrow">{item.event_date}</div><h3>{item.title}</h3>{item.organization&&<p className="journey-org">{item.organization}</p>}<p className="muted">{item.description}</p></div></article>)}</div>
</motion.div></section>}
