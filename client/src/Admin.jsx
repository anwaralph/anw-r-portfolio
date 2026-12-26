import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import AdminContent from './AdminContent.jsx';
import AdminCertificates from './AdminCertificates.jsx';

const empty = { title: '', description: '', tech: '', role: '', status: '', liveUrl: '', repoUrl: '' };

function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { token } = await api.login(form);
      localStorage.setItem('token', token);
      onLogin();
    } catch (err) { setError(err.message); }
  };

  return (
    <form className="form admin" onSubmit={submit}>
      <h1>Admin login</h1>
      <label>Email<input type="email" required onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" required onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
      <button>Log in</button>
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}

function Dashboard({ onLogout }) {
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(null);
  const [status, setStatus] = useState({ ok: '', err: '' });

  const load = async () => {
    try {
      setProjects(await api.projects());
      setMessages(await api.messages());
    } catch (e) {
      if (/log in/i.test(e.message)) onLogout();
      else setStatus({ ok: '', err: e.message });
    }
  };
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    if (file) data.append('image', file);
    try {
      await api.saveProject(data, editing);
      setStatus({ ok: editing ? 'Project updated.' : 'Project published.', err: '' });
      setForm(empty); setFile(null); setEditing(null); e.target.reset();
      load();
    } catch (err) { setStatus({ ok: '', err: err.message }); }
  };

  const edit = (p) => {
    setEditing(p._id);
    setForm({ title: p.title, description: p.description, tech: p.tech.join(', '), role: p.role || '', status: p.status || '', liveUrl: p.liveUrl || '', repoUrl: p.repoUrl || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this project? This cannot be undone.')) return;
    await api.deleteProject(id);
    load();
  };

  return (
    <main className="admin wide">
      <div className="bar"><h1>{editing ? 'Edit project' : 'Add a project'}</h1>
        <p><a href="/">View site</a> <button className="link" onClick={onLogout}>Log out</button></p></div>

      <form className="form" onSubmit={submit}>
        <label>Title<input value={form.title} onChange={set('title')} required /></label>
        <label>Description<textarea rows="4" value={form.description} onChange={set('description')} required /></label>
        <label>Tech used (comma separated)<input value={form.tech} onChange={set('tech')} placeholder="React, Node.js, MongoDB" /></label>
        <label>Your role<input value={form.role} onChange={set('role')} /></label>
        <label>Status<input value={form.status} onChange={set('status')} placeholder="Finished, 2026" /></label>
        <label>Live demo link<input type="url" value={form.liveUrl} onChange={set('liveUrl')} /></label>
        <label>Source code link<input type="url" value={form.repoUrl} onChange={set('repoUrl')} /></label>
        <label>Screenshot (max 5 MB)<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></label>
        <button>{editing ? 'Save changes' : 'Publish project'}</button>
        {editing && <button type="button" className="link" onClick={() => { setEditing(null); setForm(empty); }}>Cancel edit</button>}
        {status.ok && <p className="ok" role="status">{status.ok}</p>}
        {status.err && <p className="err" role="alert">{status.err}</p>}
      </form>

      <h2>Published projects</h2>
      {!projects.length && <p className="note">No projects yet. Add your first one above.</p>}
      <ul className="rows">
        {projects.map((p) => (
          <li key={p._id}><span>{p.title}</span>
            <span><button className="link" onClick={() => edit(p)}>Edit</button> <button className="link danger" onClick={() => remove(p._id)}>Delete</button></span></li>
        ))}
      </ul>

      <AdminCertificates />

      <AdminContent />

      <h2>Messages</h2>
      {!messages.length && <p className="note">No messages yet.</p>}
      <ul className="rows msgs">
        {messages.map((m) => (
          <li key={m._id}><strong>{m.name || 'Anonymous'}</strong> <em>{m.contact}</em><p>{m.message}</p></li>
        ))}
      </ul>
    </main>
  );
}

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem('token'));
  const logout = () => { localStorage.removeItem('token'); setLoggedIn(false); };
  return loggedIn ? <Dashboard onLogout={logout} /> : <Login onLogin={() => setLoggedIn(true)} />;
}