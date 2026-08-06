import axios from "axios";

// Default API URL pointing to the FastAPI backend service
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to inject JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("nexus_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle unauthorized errors (redirect to login)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("nexus_token");
      localStorage.removeItem("nexus_user");
      // Only redirect if we are not already on login or landing
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/" && path !== "/about") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err, fallback = "An unexpected error occurred.") => {
  if (!err) return fallback;
  const detail = err.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => (d.msg ? `${d.loc ? d.loc.filter(x => x !== "body").join(".") : "field"}: ${d.msg}` : JSON.stringify(d))).join("; ");
  }
  if (typeof detail === "object" && detail !== null) {
    return detail.msg || JSON.stringify(detail);
  }
  if (err.message) {
    if (err.message === "Network Error") return "Network Error: Unable to reach backend service at http://127.0.0.1:8000.";
    return err.message;
  }
  return fallback;
};

export const authAPI = {
  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    if (res.data.access_token) {
      localStorage.setItem("nexus_token", res.data.access_token);
      localStorage.setItem("nexus_user", JSON.stringify(res.data.user));
    }
    return res.data;
  },
  register: async (registerData, password, fullName) => {
    let payload = {};
    if (typeof registerData === "object" && registerData !== null) {
      payload = {
        email: registerData.email,
        password: registerData.password,
        full_name: registerData.fullName || registerData.full_name,
        company_name: registerData.companyName || registerData.company_name,
        business_type: registerData.businessType || registerData.business_type,
        country: registerData.country,
        timezone: registerData.timezone,
        preferred_language: registerData.preferredLanguage || registerData.preferred_language
      };
    } else {
      payload = { email: registerData, password: password, full_name: fullName };
    }
    const res = await api.post("/auth/register", payload);
    if (res.data.access_token) {
      localStorage.setItem("nexus_token", res.data.access_token);
      localStorage.setItem("nexus_user", JSON.stringify(res.data.user));
    }
    return res.data;
  },
  getMe: async () => {
    const res = await api.get("/auth/me");
    return res.data;
  },
  logout: () => {
    localStorage.removeItem("nexus_token");
    localStorage.removeItem("nexus_user");
  },
};

export const conversationsAPI = {
  list: async () => {
    const res = await api.get("/conversations");
    return res.data;
  },
  getMessages: async (conversationId) => {
    const res = await api.get(`/conversations/${conversationId}/messages`);
    return res.data;
  },
  toggleEscalation: async (conversationId, escalate, reason = "") => {
    const res = await api.post(`/conversations/${conversationId}/escalate?escalate=${escalate}&reason=${encodeURIComponent(reason)}`);
    return res.data;
  },
  sendReply: async (conversationId, text) => {
    const res = await api.post(`/conversations/${conversationId}/reply`, { text });
    return res.data;
  },
  logCorrection: async (conversationId, messageId, originalAiReply, humanReply, topic = "General") => {
    const res = await api.post(`/conversations/${conversationId}/correction`, {
      message_id: messageId,
      original_ai_reply: originalAiReply,
      human_reply: humanReply,
      topic,
    });
    return res.data;
  },
};

export const leadsAPI = {
  list: async () => {
    const res = await api.get("/leads");
    return res.data;
  },
  updateStatus: async (leadId, status) => {
    const res = await api.put(`/leads/${leadId}/status`, { status });
    return res.data;
  },
};

export const appointmentsAPI = {
  list: async () => {
    const res = await api.get("/appointments");
    return res.data;
  },
};

export const settingsAPI = {
  get: async () => {
    const res = await api.get("/settings");
    return res.data;
  },
  update: async (settingsData) => {
    const res = await api.post("/settings", settingsData);
    return res.data;
  },
  connectTelegram: async (botToken) => {
    const res = await api.post("/settings/connect-telegram", { bot_token: botToken });
    return res.data;
  },
};

export const documentsAPI = {
  list: async () => {
    const res = await api.get("/documents");
    return res.data;
  },
  upload: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },
  delete: async (docId) => {
    const res = await api.delete(`/documents/${docId}`);
    return res.data;
  },
};

export const analyticsAPI = {
  getStats: async () => {
    const res = await api.get("/analytics/stats");
    return res.data;
  },
  getCharts: async () => {
    const res = await api.get("/analytics/charts");
    return res.data;
  },
  getUsageCost: async () => {
    const res = await api.get("/analytics/usage-cost");
    return res.data;
  },
  getTraces: async (limit = 50) => {
    const res = await api.get(`/analytics/traces?limit=${limit}`);
    return res.data;
  },
  getTraceDetail: async (requestId) => {
    const res = await api.get(`/analytics/traces/${requestId}`);
    return res.data;
  },
  simulateTrace: async (query, channel = "Telegram Bot") => {
    const res = await api.post("/analytics/traces/simulate", { query, channel });
    return res.data;
  },
};

export const securityAPI = {
  getStatus: async () => {
    const res = await api.get("/security/status");
    return res.data;
  },
  getSessions: async () => {
    const res = await api.get("/security/sessions");
    return res.data;
  },
  revokeSession: async (sessionId) => {
    const res = await api.post(`/security/sessions/${sessionId}/revoke`);
    return res.data;
  },
  getKeys: async () => {
    const res = await api.get("/security/keys");
    return res.data;
  },
  createKey: async (name) => {
    const res = await api.post("/security/keys", { name });
    return res.data;
  },
  revokeKey: async (keyId) => {
    const res = await api.delete(`/security/keys/${keyId}`);
    return res.data;
  },
  getHeaders: async () => {
    const res = await api.get("/security/headers");
    return res.data;
  },
  getAuditLogs: async () => {
    const res = await api.get("/security/audit-logs");
    return res.data;
  },
};

export const executiveInsightsAPI = {
  get: async () => {
    const res = await api.get("/executive-insights");
    return res.data;
  },
};

export const dashboardAssistantAPI = {
  query: async (queryText) => {
    const res = await api.post("/dashboard-assistant/query", { query: queryText });
    return res.data;
  },
};

export const notificationsAPI = {
  list: async () => {
    const res = await api.get("/notifications");
    return res.data;
  },
  markRead: async (notifId) => {
    const res = await api.put(`/notifications/${notifId}/read`);
    return res.data;
  },
  markAllRead: async () => {
    const res = await api.put("/notifications/read-all");
    return res.data;
  },
};

export const learningAPI = {
  getCorrections: async () => {
    const res = await api.get("/learning/corrections");
    return res.data;
  },
  getStats: async () => {
    const res = await api.get("/learning/stats");
    return res.data;
  },
};
export const healthAPI = {
  getSystem_health: async () => {
    const res = await api.get("/health");
    return res.data;
  },
};

export const demoAPI = {
  generate: async () => {
    const res = await api.post("/demo/generate");
    return res.data;
  },
  toggleSimulation: async (active) => {
    const res = await api.post(`/demo/simulate?active=${active}`);
    return res.data;
  },
};

export default api;
