
const API_URL = import.meta.env.VITE_API_URL || 'https://anw-r-portfolio.onrender.com';
const token = () => localStorage.getItem('token');

async function request(url, options = {}) {
  const res = await fetch(`${API_URL}${url}`, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      data.error ||
      `Server not responding properly (error ${res.status}).`
    );
  }

  return data;
}

const authHeader = () => ({
  Authorization: `Bearer ${token()}`
});

const json = (body) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

export const api = {
  projects: () => request('/api/projects'),

  sendMessage: (body) =>
    request('/api/messages', { method: 'POST', ...json(body) }),

  login: (body) =>
    request('/api/login', { method: 'POST', ...json(body) }),

  messages: () =>
    request('/api/messages', { headers: authHeader() }),

  certificates: () =>
    request('/api/certificates'),

  addCertificate: (form) =>
    request('/api/certificates', {
      method: 'POST',
      headers: authHeader(),
      body: form
    }),

  deleteCertificate: (id) =>
    request(`/api/certificates/${id}`, {
      method: 'DELETE',
      headers: authHeader()
    }),

  content: () =>
    request('/api/content'),

  saveContent: (body) =>
    request('/api/content', {
      method: 'PUT',
      headers: {
        ...authHeader(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }),

  saveProject: (form, id) =>
    request(id ? `/api/projects/${id}` : '/api/projects', {
      method: id ? 'PUT' : 'POST',
      headers: authHeader(),
      body: form
    }),

  deleteProject: (id) =>
    request(`/api/projects/${id}`, {
      method: 'DELETE',
      headers: authHeader()
    })
};
