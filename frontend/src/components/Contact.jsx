import { Code2, Link, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { contact } from '../data/portfolioData.js';
export default function Contact(){return <section id="contact" className="content-section contact-section"><div className="section-inner">
  <p className="section-eyebrow">Contact</p><h2 className="section-title">Let&apos;s make something <em>meaningful.</em></h2>
  <p className="muted contact-intro">Have a project, opportunity or just want to say hello? Reach out through any of the links below.</p>
  <div className="contact-layout"><div className="contact-details glass">
    {contact.email&&<a href={`mailto:${contact.email}`}><Mail size={18}/><span><small>Email</small>{contact.email}</span></a>}
    {contact.phone&&<a href={`tel:${contact.phone}`}><Phone size={18}/><span><small>Phone</small>{contact.phone}</span></a>}
    {contact.whatsapp_url&&<a href={contact.whatsapp_url} target="_blank" rel="noreferrer"><MessageCircle size={18}/><span><small>WhatsApp</small>Let&apos;s chat</span></a>}
    {contact.location&&<div><MapPin size={18}/><span><small>Location</small>{contact.location}</span></div>}
    {contact.github_url&&<a href={contact.github_url} target="_blank" rel="noreferrer"><Code2 size={18}/><span><small>GitHub</small>View profile</span></a>}
    {contact.linkedin_url&&<a href={contact.linkedin_url} target="_blank" rel="noreferrer"><Link size={18}/><span><small>LinkedIn</small>Connect with me</span></a>}
  </div><div className="contact-form glass"><h3>Say hello</h3><p className="muted">Your email app will open with a pre-filled message.</p><a className="admin-primary" href={`mailto:${contact.email}?subject=${encodeURIComponent('Portfolio enquiry')}`}>Email me</a></div></div>
</div></section>}
