const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

let authTokenGetter = null;

/**
 * Registers the Clerk getToken() function so API requests include Bearer auth.
 */
export function setAuthTokenGetter(getter) {
  authTokenGetter = typeof getter === 'function' ? getter : null;
}

/**
 * Centralized API service using native fetch.
 * All HTTP requests to the backend go through this module.
 */

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const authHeaders = {};
  if (authTokenGetter) {
    try {
      const token = await authTokenGetter();
      if (token) {
        authHeaders.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn('Could not retrieve auth token:', err?.message);
    }
  }

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
    ...options,
  };

  // Remove Content-Type for FormData
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || errorData?.message || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.code = errorData?.error?.code;
    error.details = errorData;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const result = await response.json();
  return result;
}

export const api = {
  get: (endpoint, options) => request(endpoint, { method: 'GET', ...options }),
  post: (endpoint, data, options) =>
    request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    }),
  put: (endpoint, data, options) =>
    request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    }),
  patch: (endpoint, data, options) =>
    request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      ...options,
    }),
  delete: (endpoint, options) => request(endpoint, { method: 'DELETE', ...options }),
};

// Domain-specific API helpers

export const tasksAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/tasks${query ? `?${query}` : ''}`);
  },
  getById: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  toggleComplete: (id) => api.patch(`/tasks/${id}/complete`),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export const expensesAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/expenses${query ? `?${query}` : ''}`);
  },
  getSummary: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/expenses/summary${query ? `?${query}` : ''}`);
  },
  getById: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

export const remindersAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/reminders${query ? `?${query}` : ''}`);
  },
  getById: (id) => api.get(`/reminders/${id}`),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  toggleComplete: (id) => api.patch(`/reminders/${id}/complete`),
  delete: (id) => api.delete(`/reminders/${id}`),
};

export const assistantAPI = {
  sendMessage: (message, pendingAction = null) =>
    api.post('/assistant/message', { message, pendingAction }),
  confirmAction: (action, targetId, confirmed) =>
    api.post('/assistant/confirm', { action, targetId, confirmed }),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
