const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('access_token');
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }

  return data;
}

function queryString(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.append(key, value);
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  getCitizens: () => request('/citizens'),
  getCitizen: (id) => request(`/citizens/${id}`),
  createCitizen: (body) => request('/citizens', { method: 'POST', body: JSON.stringify(body) }),
  updateCitizen: (id, body) =>
    request(`/citizens/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteCitizen: (id) => request(`/citizens/${id}`, { method: 'DELETE' }),

  getLandCases: (params = {}) => request(`/land-cases${queryString(params)}`),
  getLandCase: (id) => request(`/land-cases/${id}`),
  getLandCasesByCitizen: (citizenId, params = {}) =>
    request(`/land-cases/citizen/${citizenId}${queryString(params)}`),
  createLandCase: (body) =>
    request('/land-cases', { method: 'POST', body: JSON.stringify(body) }),
  updateLandCase: (id, body) =>
    request(`/land-cases/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteLandCase: (id) => request(`/land-cases/${id}`, { method: 'DELETE' }),
  assignOfficer: (caseId, officerId) =>
    request(`/land-cases/${caseId}/officers/${officerId}`, { method: 'POST' }),
  unassignOfficer: (caseId, officerId) =>
    request(`/land-cases/${caseId}/officers/${officerId}`, { method: 'DELETE' }),

  getLandOfficers: () => request('/land-officers'),
  createLandOfficer: (body) =>
    request('/land-officers', { method: 'POST', body: JSON.stringify(body) }),
  updateLandOfficer: (id, body) =>
    request(`/land-officers/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteLandOfficer: (id) => request(`/land-officers/${id}`, { method: 'DELETE' }),
};
