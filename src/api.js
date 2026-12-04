export const CATEGORIES = [
  'Rassomlik',
  'Grafik dizayn',
  'Fotografiya',
  '3D & Digital Art',
  'Kalligrafiya / Boshqa',
];

export function formatSom(amount) {
  return `${Number(amount || 0).toLocaleString('ru-RU')} so'm`;
}

export function getCreatorToken() {
  return localStorage.getItem('3kun_creator_token') || '';
}

export function setCreatorToken(token) {
  if (token) localStorage.setItem('3kun_creator_token', token);
  else localStorage.removeItem('3kun_creator_token');
}

export function getAdminToken() {
  return localStorage.getItem('3kun_admin_token') || '';
}

export function setAdminToken(token) {
  if (token) localStorage.setItem('3kun_admin_token', token);
  else localStorage.removeItem('3kun_admin_token');
}

export async function apiFetch(path, { method = 'GET', body, token, isFormData = false } = {}) {
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(path, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Server bilan aloqada xatolik yuz berdi');
  }
  return data;
}
