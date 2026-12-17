const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001/api';

// Helper for HTTP requests
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('dormmatch_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `HTTP Error ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const api = {
  // Auth API
  auth: {
    login: async (identifier, password, role) => {
      const res = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, role })
      });
      if (res.token) {
        localStorage.setItem('dormmatch_token', res.token);
        localStorage.setItem('dormmatch_user', JSON.stringify(res.user));
      }
      return res;
    },
    register: async (userData) => {
      const res = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
      if (res.token) {
        localStorage.setItem('dormmatch_token', res.token);
        localStorage.setItem('dormmatch_user', JSON.stringify(res.user));
      }
      return res;
    },
    getMe: async () => {
      return await request('/auth/me');
    },
    updateMe: async (profileData) => {
      const res = await request('/auth/me', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
      if (res.user) {
        localStorage.setItem('dormmatch_user', JSON.stringify(res.user));
      }
      return res;
    },
    logout: () => {
      localStorage.removeItem('dormmatch_token');
      localStorage.removeItem('dormmatch_user');
    },
    getStoredUser: () => {
      try {
        const stored = localStorage.getItem('dormmatch_user');
        return stored ? JSON.parse(stored) : null;
      } catch (e) {
        return null;
      }
    }
  },

  // User Management REST API
  users: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return await request(`/users${query ? `?${query}` : ''}`);
    },
    getStats: async () => {
      return await request('/users/stats');
    },
    getById: async (id) => {
      return await request(`/users/${id}`);
    },
    create: async (userData) => {
      return await request('/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
    },
    update: async (id, updates) => {
      return await request(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
    },
    toggleVerification: async (id) => {
      return await request(`/users/${id}/verify`, {
        method: 'PUT'
      });
    },
    delete: async (id) => {
      return await request(`/users/${id}`, {
        method: 'DELETE'
      });
    },
    reset: async () => {
      return await request('/users/reset', {
        method: 'POST'
      });
    }
  },

  // Listings API
  listings: {
    getAll: async (filters = {}) => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          params.append(key, val);
        }
      });
      const query = params.toString();
      return await request(`/listings${query ? `?${query}` : ''}`);
    },
    getById: async (id) => {
      return await request(`/listings/${id}`);
    },
    create: async (listingData) => {
      return await request('/listings', {
        method: 'POST',
        body: JSON.stringify(listingData)
      });
    },
    update: async (id, data) => {
      return await request(`/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    delete: async (id) => {
      return await request(`/listings/${id}`, {
        method: 'DELETE'
      });
    },
    manageUnit: async (listingId, unitId, unitData) => {
      return await request(`/listings/${listingId}/units/${unitId}`, {
        method: 'PUT',
        body: JSON.stringify(unitData)
      });
    }
  },

  // Applications & Inquiries
  applications: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return await request(`/applications${query ? `?${query}` : ''}`);
    },
    create: async (appData) => {
      return await request('/applications', {
        method: 'POST',
        body: JSON.stringify(appData)
      });
    },
    updateStatus: async (id, status, assignmentData = {}) => {
      return await request(`/applications/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, ...assignmentData })
      });
    },
    assignRoom: async (id, assignmentData) => {
      return await request(`/applications/${id}/assign`, {
        method: 'POST',
        body: JSON.stringify(assignmentData)
      });
    }
  },

  // Reviews API
  reviews: {
    getByListing: async (listingId) => {
      return await request(`/reviews/listing/${listingId}`);
    },
    create: async (reviewData) => {
      return await request('/reviews', {
        method: 'POST',
        body: JSON.stringify(reviewData)
      });
    },
    getAll: async () => {
      return await request('/reviews');
    },
    delete: async (id) => {
      return await request(`/reviews/${id}`, {
        method: 'DELETE'
      });
    }
  },

  // Support & Helpdesk
  support: {
    getAll: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return await request(`/support${query ? `?${query}` : ''}`);
    },
    sendTicket: async (ticketData) => {
      return await request('/support', {
        method: 'POST',
        body: JSON.stringify(ticketData)
      });
    },
    replyTicket: async (id, replyData) => {
      return await request(`/support/${id}/reply`, {
        method: 'PUT',
        body: JSON.stringify(replyData)
      });
    },
    updateStatus: async (id, status) => {
      return await request(`/support/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
    }
  },

  // Live Chat API
  chat: {
    getConversations: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return await request(`/chat/conversations${query ? `?${query}` : ''}`);
    },
    getMessages: async (conversationId, params = {}) => {
      const query = new URLSearchParams(params).toString();
      return await request(`/chat/messages/${conversationId}${query ? `?${query}` : ''}`);
    },
    sendMessage: async (data) => {
      return await request('/chat/messages', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    },
    markRead: async (conversationId, data = {}) => {
      return await request(`/chat/messages/${conversationId}/read`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    getUnreadCount: async (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return await request(`/chat/unread-count${query ? `?${query}` : ''}`);
    },
    translate: async (texts, targetLang = 'EN-US') => {
      return await request('/chat/translate', {
        method: 'POST',
        body: JSON.stringify({ texts, targetLang })
      });
    }
  }
};
