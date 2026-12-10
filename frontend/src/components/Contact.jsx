import { useEffect, useState } from 'react';
import { Code2, Link, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import useApi from '../lib/useApi.js';

export default function Contact() {
  const { status, data } = useApi('/api/contact', json => json.contact || {});
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [state, setState] = useState({ busy: false, error: '', success: '' });
  const contact = data || {};
  const update = e => setForm(v => ({ ...v, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setState({ busy: true, error: '', success: '' });
    try {
      const tokenRes = await fetch('/api/contact/csrf', { credentials: 'same-origin' });
      const tokenData = await tokenRes.json();
      if (!tokenRes.ok) throw new Error(tokenData.error || 'Could not start secure form session.');
      const res = await fetch('/api/contact/messages', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': tokenData.csrf_token, Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || 'Your message could not be sent.');
      setForm({ name: '', email: '', subject: '', message: '' });
      const success = result.email_notification_sent
        ? 'Thanks! Your message was saved and an email notification was sent.'
        : 'Thanks! Your message was saved in my portfolio inbox. Email notifications are not configured yet.';
      setState({ busy: false, error: '', success });
    } catch (err) { setState({ busy: false, error: err.message, success: '' }); }
  };

  return <section id="contact" className="content-section contact-section">
    <div className="section-inner">
      <p className="section-eyebrow">Contact</p>
      <h2 className="section-title">Let's make something <em>meaningful.</em></h2>
      <p className="muted contact-intro">Have a project, opportunity or just want to say hello? Send me a message.</p>
      {status === 'error' && <p className="muted">Contact details are temporarily unavailable, but you can still use the form.</p>}
      <div className="contact-layout">
        <div className="contact-details glass">
          {contact.email && <a href={`mailto:${contact.email}`}><Mail size={18}/><span><small>Email</small>{contact.email}</span></a>}
          {contact.phone && <a href={`tel:${contact.phone}`}><Phone size={18}/><span><small>Phone</small>{contact.phone}</span></a>}
          {contact.whatsapp_url && <a href={contact.whatsapp_url} target="_blank" rel="noreferrer"><MessageCircle size={18}/><span><small>WhatsApp</small>Let's chat</span></a>}
          {contact.location && <div><MapPin size={18}/><span><small>Location</small>{contact.location}</span></div>}
          {contact.github_url && <a href={contact.github_url} target="_blank" rel="noreferrer"><Code2 size={18}/><span><small>GitHub</small>View profile</span></a>}
          {contact.linkedin_url && <a href={contact.linkedin_url} target="_blank" rel="noreferrer"><Link size={18}/><span><small>LinkedIn</small>Connect with me</span></a>}
          {!contact.email && !contact.phone && !contact.location && !contact.github_url && !contact.linkedin_url && !contact.whatsapp_url && <p className="muted">Contact links will appear here once added in the admin dashboard.</p>}
        </div>
        <form className="contact-form glass" onSubmit={submit}>
          <label>Your name<input name="name" value={form.name} onChange={update} maxLength="100" required /></label>
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} maxLength="190" required /></label>
          <label>Subject<input name="subject" value={form.subject} onChange={update} maxLength="180" /></label>
          <label>Message<textarea name="message" rows="5" value={form.message} onChange={update} maxLength="5000" required /></label>
          {state.error && <p className="contact-feedback error">{state.error}</p>}
          {state.success && <p className="contact-feedback success">{state.success}</p>}
          <button className="admin-primary" disabled={state.busy}><Send size={16}/>{state.busy ? 'Sending…' : 'Send message'}</button>
        </form>
      </div>
    </div>
  </section>;
}
