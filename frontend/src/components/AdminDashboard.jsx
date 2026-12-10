import { useEffect, useMemo, useState } from 'react';
import { Activity, Award, BriefcaseBusiness, Code2, GraduationCap, LayoutDashboard, LogOut, Plus, Save, Trash2, X, Eye, EyeOff, RefreshCw, Mail, Check, Inbox } from 'lucide-react';

const API = '/api/admin';
let csrfToken = '';
async function csrf() {
  const r = await fetch(`${API}/csrf`, { credentials: 'same-origin' });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || 'Could not start secure session');
  csrfToken = d.csrf_token;
  return csrfToken;
}
async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && !csrfToken) await csrf();
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = { Accept: 'application/json', ...(options.body && !isForm ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers['X-CSRFToken'] = csrfToken;
  const r = await fetch(`${API}${path}`, { ...options, headers, credentials: 'same-origin' });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `Request failed (${r.status})`);
  return d;
}

const nav = [
  ['overview', 'Overview', LayoutDashboard], ['profile', 'Profile', GraduationCap],
  ['skills', 'Skills', Code2], ['projects', 'Projects', BriefcaseBusiness],
  ['journey', 'Journey', Activity], ['achievements', 'Achievements', Award],
  ['contact', 'Contact details', Mail], ['inbox', 'Messages', Inbox],
];
const profileFields = [
  ['full_name','Full name'],['headline','Headline'],['tagline','Tagline'],['intro','Short intro'],['about_text','About me'],
  ['college','College'],['location','Location'],['degree','Degree'],['branch','Branch'],['year_of_study','Year of study'],
  ['semester','Semester'],['current_cgpa','Current CGPA'],['expected_graduation','Expected graduation'],['tenth_score','10th score'],
  ['twelfth_score','12th / Diploma score'],['career_goal','Career goal'],['email','Email'],['github_url','GitHub URL'],['linkedin_url','LinkedIn URL'],
];
const configs = {
  skills: { title: 'Skill', fields: [['category','Category'],['name','Skill name'],['note','Note'],['sort_order','Display order','number']] },
  projects: { title: 'Project', fields: [['title','Project title'],['description','Description','textarea'],['technologies','Technologies (comma separated)'],['status','Status'],['github_url','GitHub URL'],['live_url','Live demo URL'],['image_url','Image URL'],['sort_order','Display order','number']] },
  journey: { title: 'Journey entry', fields: [['title','Title'],['organization','Organization'],['description','Description','textarea'],['event_date','Date / period'],['sort_order','Display order','number']] },
  achievements: { title: 'Achievement', fields: [['title','Title'],['issuer','Issuer'],['description','Description','textarea'],['achievement_date','Date'],['credential_url','Credential URL (optional)'],['certificate_file','Upload certificate (PDF, PNG, JPG or WEBP)','file'],['sort_order','Display order','number']] },
};
const blank = (section) => ({ ...(section === 'skills' ? { category: '', name: '', note: '', sort_order: 0, is_visible: true } : section === 'projects' ? { title: '', description: '', technologies: '', status: '', github_url: '', live_url: '', image_url: '', sort_order: 0, is_visible: true } : section === 'journey' ? { title: '', organization: '', description: '', event_date: '', sort_order: 0, is_visible: true } : { title: '', issuer: '', description: '', achievement_date: '', credential_url: '', certificate_file_url: '', sort_order: 0, is_visible: true }) });

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [section, setSection] = useState('overview');
  const [data, setData] = useState({ profile: {}, skills: [], projects: [], journey: [], achievements: [], events: [], contact: {}, messages: [] });
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setBusy(true); setError('');
    try {
      const [profile, skills, projects, journey, achievements, events] = await Promise.all([
        fetch('/api/profile').then(r => r.json()), fetch('/api/skills').then(r => r.json()), fetch('/api/projects').then(r => r.json()),
        fetch('/api/journey').then(r => r.json()), fetch('/api/achievements').then(r => r.json()), request('/security-events'),
      ]);
      const adminSkills = await request('/skills');
      const adminProjects = await request('/projects');
      const adminJourney = await request('/journey');
      const adminAchievements = await request('/achievements');
      const [contact, messages] = await Promise.all([request('/contact'), request('/contact/messages')]);
      setData({ profile: profile.profile || {}, skills: adminSkills.skills || [], projects: adminProjects.projects || [], journey: adminJourney.journey || [], achievements: adminAchievements.achievements || [], events: events.events || [], contact: contact.contact || {}, messages: messages.messages || [] });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  useEffect(() => {
    (async () => {
      try { await csrf(); const me = await request('/me'); if (me.authenticated) { setAuthenticated(true); await load(); } }
      catch (e) { setError(e.message); }
    })();
  }, []);

  const login = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { await csrf(); const d = await request('/login', { method: 'POST', body: JSON.stringify({ username, password }) }); await csrf(); setAuthenticated(true); setUsername(d.username || username); setPassword(''); await load(); }
    catch (e2) { setError(e2.message); }
    finally { setBusy(false); }
  };
  const logout = async () => { try { await request('/logout', { method: 'POST', body: '{}' }); } catch { /* session may already have expired */ } setAuthenticated(false); setSection('overview'); };
  const saveProfile = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    const form = new FormData(e.currentTarget); const payload = Object.fromEntries(form.entries());
    payload.interests = String(payload.interests || '').split(',').map(x => x.trim()).filter(Boolean);
    payload.activities = String(payload.activities || '').split(',').map(x => x.trim()).filter(Boolean);
    try { await request('/profile', { method: 'PUT', body: JSON.stringify(payload) }); setMessage('Profile updated successfully.'); await load(); }
    catch (e2) { setError(e2.message); }
    finally { setBusy(false); }
  };

  const saveContact = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    const values = Object.fromEntries(new FormData(e.currentTarget).entries());
    try { await request('/contact', { method: 'PUT', body: JSON.stringify(values) }); setMessage('Contact information updated.'); await load(); }
    catch (e2) { setError(e2.message); }
    finally { setBusy(false); }
  };
  const updateMessageStatus = async (id, status) => {
    try { await request(`/contact/messages/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); }
    catch (e) { setError(e.message); }
  };
  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this message permanently?')) return;
    try { await request(`/contact/messages/${id}`, { method: 'DELETE' }); setMessage('Message deleted.'); await load(); }
    catch (e) { setError(e.message); }
  };

  const openNew = (kind) => setEditor({ kind, id: null, values: blank(kind) });
  const openEdit = (kind, row) => setEditor({ kind, id: row.id, values: { ...row, technologies: Array.isArray(row.technologies) ? row.technologies.join(', ') : row.technologies || '' } });
  const saveEntry = async (e) => {
    e.preventDefault(); if (!editor) return; setBusy(true); setError(''); setMessage('');
    const form = new FormData(e.currentTarget); const values = Object.fromEntries(form.entries());
    values.sort_order = Number(values.sort_order || 0); values.is_visible = form.get('is_visible') === 'on';
    if (editor.kind === 'skills') values.is_visible = form.get('is_visible') === 'on';
    if (editor.kind === 'projects') values.technologies = String(values.technologies || '').split(',').map(x => x.trim()).filter(Boolean);
    try {
      const path = `/${editor.kind}${editor.id ? `/${editor.id}` : ''}`;
      let body;
      if (editor.kind === 'achievements') {
        body = new FormData();
        ['title','issuer','description','achievement_date','credential_url','certificate_file_url','sort_order'].forEach(key => body.append(key, String(values[key] ?? '')));
        body.append('is_visible', values.is_visible ? '1' : '0');
        const file = form.get('certificate_file');
        if (file && file.size) body.append('certificate_file', file);
      } else {
        body = JSON.stringify(values);
      }
      await request(path, { method: editor.id ? 'PUT' : 'POST', body });
      setEditor(null); setMessage(`${configs[editor.kind].title} saved.`); await load();
    } catch (e2) { setError(e2.message); }
    finally { setBusy(false); }
  };
  const removeEntry = async (kind, id) => {
    if (!window.confirm('Delete this entry permanently?')) return;
    try { await request(`/${kind}/${id}`, { method: 'DELETE' }); setMessage('Entry deleted.'); await load(); }
    catch (e) { setError(e.message); }
  };
  const toggleVisibility = async (kind, row) => {
    const values = { ...row, is_visible: !Boolean(row.is_visible) };
    if (kind === 'projects' && typeof values.technologies === 'string') values.technologies = JSON.parse(values.technologies || '[]');
    if (kind === 'skills' || kind === 'projects' || kind === 'journey' || kind === 'achievements') {
      try { await request(`/${kind}/${row.id}`, { method: 'PUT', body: JSON.stringify(values) }); await load(); }
      catch (e) { setError(e.message); }
    }
  };

  const counts = useMemo(() => ({ skills: data.skills.length, projects: data.projects.length, journey: data.journey.length, achievements: data.achievements.length }), [data]);
  if (!authenticated) return <main className="admin-login-wrap"><form className="admin-login glass" onSubmit={login}><div className="admin-kicker">SUSAADHANA / PRIVATE SPACE</div><h1>Admin <em>login</em></h1><p className="muted">Sign in to manage your portfolio content.</p><label>Username<input autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>{error && <p className="admin-error">{error}</p>}<button className="admin-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button><a className="admin-back" href="/">← Back to portfolio</a></form></main>;

  const list = data[section] || [];
  return <main className="admin-app"><aside className="admin-sidebar"><a href="/" className="admin-brand">S<span>✦</span></a><div className="admin-kicker">CONTROL ROOM</div><h2>Admin space</h2><p className="muted">Manage your universe.</p><div className="admin-nav">{nav.map(([key, label, Icon]) => <button key={key} className={section === key ? 'selected' : ''} onClick={() => { setSection(key); setEditor(null); setError(''); }}><Icon size={17}/>{label}</button>)}</div><button className="admin-logout" onClick={logout}><LogOut size={16}/> Sign out</button></aside>
    <section className="admin-content"><header className="admin-header"><div><div className="admin-kicker">PRIVATE WORKSPACE</div><h1>{nav.find(x => x[0] === section)?.[1]}</h1></div><div className="admin-header-actions"><button className="admin-secondary" onClick={load}><RefreshCw size={15}/> Refresh</button><a className="admin-secondary" href="/" target="_blank"><Eye size={15}/> View site</a></div></header>
      {error && <div className="admin-alert error">{error}</div>}{message && <div className="admin-alert success">{message}</div>}
      {busy && <div className="admin-loading">Working…</div>}
      {section === 'overview' && <><div className="admin-stats">{Object.entries(counts).map(([k,v]) => <article className="admin-stat" key={k}><span>{k}</span><strong>{v}</strong></article>)}</div><div className="admin-panel"><h3>Recent security activity</h3>{data.events.length ? data.events.slice(0,10).map(ev => <div className="admin-event" key={ev.id}><span>{ev.event_type.replaceAll('_',' ')}</span><span>{ev.username || '—'}</span><time>{String(ev.created_at || '').slice(0,19)}</time></div>) : <p className="muted">No security activity recorded yet.</p>}</div></>}
      {section === 'contact' && <form className="admin-panel admin-form" onSubmit={saveContact}><h3>Public contact information</h3><p className="muted">These details appear in the Contact section of your public portfolio.</p><div className="admin-form-grid">{[['email','Public email','email'],['phone','Phone number','tel'],['whatsapp_url','WhatsApp link','url'],['github_url','GitHub URL','url'],['linkedin_url','LinkedIn URL','url'],['location','Location','text']].map(([key,label,type]) => <label key={key}>{label}<input name={key} type={type} defaultValue={data.contact[key] || ''} /></label>)}</div><button className="admin-primary"><Save size={16}/> Save contact information</button></form>}
      {section === 'inbox' && <><div className="admin-list-head"><p className="muted">Messages sent through your public portfolio contact form.</p><strong>{data.messages.filter(m => m.status === 'unread').length} unread</strong></div><div className="admin-records">{data.messages.length ? data.messages.map(msg => <article className="admin-record inbox-record" key={msg.id}><div className="admin-record-main"><h3>{msg.subject || 'New message'} <small className="inbox-status">{msg.status}</small></h3><p><strong>{msg.name}</strong> · <a href={`mailto:${msg.email}`}>{msg.email}</a></p><p className="inbox-message">{msg.message}</p><small>{String(msg.created_at || '').slice(0,19)}</small></div><div className="admin-record-actions"><a className="admin-secondary" href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject || 'Your message'}`)}`}><Mail size={15}/> Reply</a><button onClick={() => updateMessageStatus(msg.id, msg.status === 'read' ? 'unread' : 'read')}>{msg.status === 'read' ? <EyeOff size={15}/> : <Check size={15}/>} {msg.status === 'read' ? 'Unread' : 'Mark read'}</button><button className="danger" onClick={() => deleteMessage(msg.id)}><Trash2 size={16}/></button></div></article>) : <div className="admin-empty">Your inbox is empty. New contact form submissions will appear here.</div>}</div></>}
      {section === 'profile' && <form className="admin-panel admin-form" onSubmit={saveProfile}><h3>Personal and academic details</h3><div className="admin-form-grid">{profileFields.map(([key,label]) => <label className={['about_text','intro','career_goal'].includes(key) ? 'span-two' : ''} key={key}>{label}{['about_text','intro','career_goal'].includes(key) ? <textarea name={key} rows="3" defaultValue={data.profile[key] || ''}/> : <input name={key} defaultValue={data.profile[key] || ''} />}</label>)}<label>Interests (comma separated)<input name="interests" defaultValue={(data.profile.interests || []).join(', ')} /></label><label>Activities (comma separated)<input name="activities" defaultValue={(data.profile.activities || []).join(', ')} /></label></div><button className="admin-primary"><Save size={16}/> Save profile</button></form>}
      {['skills','projects','journey','achievements'].includes(section) && <><div className="admin-list-head"><p className="muted">Add, edit, publish or remove your {section}.</p><button className="admin-primary" onClick={() => openNew(section)}><Plus size={16}/> Add {configs[section].title}</button></div><div className="admin-records">{list.length ? list.map(row => <article className="admin-record" key={row.id}><div className="admin-record-main"><h3>{row.title || row.name}</h3><p>{row.description || row.note || [row.category, row.organization, row.issuer].filter(Boolean).join(' · ')}</p>{section === 'achievements' && (row.certificate_file_url || row.credential_url) && <small><a href={row.certificate_file_url || row.credential_url} target="_blank" rel="noreferrer">View certificate ↗</a></small>}<small>{row.is_visible ? 'Published' : 'Hidden'} · #{row.id}</small></div><div className="admin-record-actions"><button title={row.is_visible ? 'Hide from site' : 'Publish'} onClick={() => toggleVisibility(section, row)}>{row.is_visible ? <Eye size={16}/> : <EyeOff size={16}/>}</button><button onClick={() => openEdit(section, row)}>Edit</button><button className="danger" title="Delete" onClick={() => removeEntry(section, row.id)}><Trash2 size={16}/></button></div></article>) : <div className="admin-empty">Nothing here yet. Add your first {configs[section].title.toLowerCase()}.</div>}</div></>}
    </section>
    {editor && <div className="admin-modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setEditor(null)}><form className="admin-modal" onSubmit={saveEntry}><header><div><div className="admin-kicker">CONTENT EDITOR</div><h2>{editor.id ? 'Edit' : 'Add'} {configs[editor.kind].title}</h2></div><button type="button" className="admin-close" onClick={() => setEditor(null)}><X/></button></header><div className="admin-form-grid">{configs[editor.kind].fields.map(([key,label,type]) => <label className={type === 'textarea' || type === 'file' ? 'span-two' : ''} key={key}>{label}{type === 'textarea' ? <textarea name={key} rows="4" defaultValue={editor.values[key] || ''} required={key === 'title' || key === 'description' && editor.kind === 'projects'}/> : type === 'file' ? <><input name={key} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"/>{editor.values.certificate_file_url && <small className="admin-file-current">Current certificate: <a href={editor.values.certificate_file_url} target="_blank" rel="noreferrer">View uploaded file</a>. Upload a new file to replace it.</small>}<input type="hidden" name="certificate_file_url" value={editor.values.certificate_file_url || ''}/></> : <input name={key} type={type || 'text'} defaultValue={editor.values[key] ?? ''} required={key === 'title' || key === 'name' || key === 'category'}/>}</label>)}</div><label className="admin-checkbox"><input name="is_visible" type="checkbox" defaultChecked={Boolean(editor.values.is_visible ?? true)}/> Visible on public portfolio</label><footer><button type="button" className="admin-secondary" onClick={() => setEditor(null)}>Cancel</button><button className="admin-primary" disabled={busy}><Save size={16}/> Save changes</button></footer></form></div>}
  </main>;
}
