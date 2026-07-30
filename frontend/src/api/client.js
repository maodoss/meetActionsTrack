const API_URL = import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.detail || "Erreur serveur");
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getMeetings: () => request("/api/meetings"),
  getMeeting: (id) => request(`/api/meetings/${id}`),
  createMeeting: (payload) => request("/api/meetings", { method: "POST", body: JSON.stringify(payload) }),
  updateMeeting: (id, payload) => request(`/api/meetings/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteMeeting: (id) => request(`/api/meetings/${id}`, { method: "DELETE" }),
  getActions: () => request("/api/actions"),
  getAction: (id) => request(`/api/actions/${id}`),
  createAction: (payload) => request("/api/actions", { method: "POST", body: JSON.stringify(payload) }),
  updateAction: (id, payload) => request(`/api/actions/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteAction: (id) => request(`/api/actions/${id}`, { method: "DELETE" }),
  bulkCreateActions: (meetingId, payload) =>
    request(`/api/actions/bulk/${meetingId}`, { method: "POST", body: JSON.stringify(payload) }),
  extractActions: (meetingId, mode) => request(`/api/meetings/${meetingId}/extract-actions?mode=${mode}`, { method: "POST" }),
};
