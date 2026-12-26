import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import { defaults } from './content.js';

const sections = {
  experience: { title: 'Experience', fields: { role: 'Role', place: 'Organization', when: 'Dates', what: 'What you did' } },
  education: { title: 'Education', fields: { place: 'School or provider', what: 'Program', when: 'Year or status' } },
  skills: { title: 'Skills', fields: { group: 'Group (e.g. Frontend)', items: 'Skills, separated by commas' } },
};

export default function AdminContent() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState({ ok: '', err: '' });

  useEffect(() => {
    api.content()
      .then((saved) => setData(saved || defaults))
      .catch((e) => setStatus({ ok: '', err: e.message }));
  }, []);

  if (!data) return <p className={status.err ? 'err' : 'note'}>{status.err || 'Loading content…'}</p>;

  const change = (key, value) => { setData({ ...data, [key]: value }); setStatus({ ok: '', err: '' }); };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.saveContent(data);
      setStatus({ ok: 'Saved. Your site is updated.', err: '' });
    } catch (err) { setStatus({ ok: '', err: err.message }); }
  };

  return (
    <form className="form" onSubmit={save}>
      <h2>About</h2>
      <label>About me (leave an empty line between paragraphs)
        <textarea rows="8" value={data.about} onChange={(e) => change('about', e.target.value)} />
      </label>

      {Object.entries(sections).map(([key, { title, fields }]) => (
        <React.Fragment key={key}>
          <h2>{title}</h2>
          {data[key].map((row, i) => (
            <fieldset className="row" key={i}>
              {Object.entries(fields).map(([field, label]) => (
                <label key={field}>{label}
                  <input value={row[field] || ''} onChange={(e) => change(key, data[key].map((r, n) => (n === i ? { ...r, [field]: e.target.value } : r)))} />
                </label>
              ))}
              <button type="button" className="link danger" onClick={() => change(key, data[key].filter((_, n) => n !== i))}>Remove</button>
            </fieldset>
          ))}
          <button type="button" onClick={() => change(key, [...data[key], {}])}>Add to {title.toLowerCase()}</button>
        </React.Fragment>
      ))}

      <button>Save all changes</button>
      {status.ok && <p className="ok" role="status">{status.ok}</p>}
      {status.err && <p className="err" role="alert">{status.err}</p>}
    </form>
  );
}