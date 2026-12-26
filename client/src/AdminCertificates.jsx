import React, { useEffect, useState } from 'react';
import { api } from './api.js';

export default function AdminCertificates() {
  const [list, setList] = useState([]);
  const [status, setStatus] = useState({ ok: '', err: '' });
  const [busy, setBusy] = useState(false);

  const load = () => api.certificates().then(setList).catch((e) => setStatus({ ok: '', err: e.message }));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    try {
      await api.addCertificate(new FormData(form));
      setStatus({ ok: 'Certificate added.', err: '' });
      form.reset();
      load();
    } catch (err) { setStatus({ ok: '', err: err.message }); }
    setBusy(false);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this certificate? This cannot be undone.')) return;
    try {
      await api.deleteCertificate(id);
      load();
    } catch (err) { setStatus({ ok: '', err: err.message }); }
  };

  return (
    <>
      <h2>Certificates</h2>
      <form className="form" onSubmit={submit}>
        <label>Certificate name<input name="name" required /></label>
        <label>Issued by<input name="issuer" required placeholder="Evangadi" /></label>
        <label>File (PDF or image, max 5 MB)<input name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required /></label>
        <button disabled={busy}>{busy ? 'Uploading…' : 'Add certificate'}</button>
        {status.ok && <p className="ok" role="status">{status.ok}</p>}
        {status.err && <p className="err" role="alert">{status.err}</p>}
      </form>
      <ul className="rows">
        {list.map((c) => (
          <li key={c._id}><span>{c.name} ({c.issuer})</span>
            <span><a href={c.file} target="_blank" rel="noreferrer">View</a> <button className="link danger" onClick={() => remove(c._id)}>Delete</button></span></li>
        ))}
      </ul>
    </>
  );
}