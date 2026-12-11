import { motion } from 'framer-motion';
import { Code2, Layout, Database, Wrench, Cpu, Server } from 'lucide-react';
import { skills as categories } from '../data/portfolioData.js';
const ICONS = {'Programming Languages':Code2,'Frontend Development':Layout,'Backend Development':Server,Databases:Database,'Development Tools':Wrench,'Core Computer Science':Cpu};
export default function Skills() {
  return <section id="skills" className="content-section"><motion.div className="section-inner" initial="hidden" whileInView="show" viewport={{once:true,amount:.2}} variants={{show:{transition:{staggerChildren:.1}}}}>
    <motion.p variants={{hidden:{opacity:0},show:{opacity:1}}} className="section-eyebrow">Skills</motion.p>
    <motion.h2 variants={{hidden:{opacity:0,y:20},show:{opacity:1,y:0}}} className="section-title">Tools I think with.</motion.h2>
    <div className="skills-grid">{categories.map(cat=>{const Icon=ICONS[cat.name]||Cpu;return <motion.article key={cat.name} className="glass skill-card" variants={{hidden:{opacity:0,y:24},show:{opacity:1,y:0,transition:{duration:.7}}}} whileHover={{y:-6}}>
      <div className="skill-card-head"><span className="skill-icon"><Icon size={18}/></span><h3>{cat.name}</h3></div>
      <ul className="chip-list">{cat.skills.map(s=><li key={s.name} className="chip">{s.name}</li>)}</ul>
    </motion.article>})}</div>
  </motion.div></section>;
}
