const BASE = "/api";

// DRF sends errors in a few different shapes, this turns them into one string
function errorMessage(data, status) {
  if (!data) return `Request failed (${status})`;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;

  const parts = [];
  for (const [field, msgs] of Object.entries(data)) {
    const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
    parts.push(field === "non_field_errors" ? text : `${field}: ${text}`);
  }
  return parts.join("\n") || `Request failed (${status})`;
}

export async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Token ${token}`;

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    // some error pages aren't JSON, that's ok
  }

  // happens if the token was deleted on the server (e.g. db reset)
  if (res.status === 401 && token && data?.detail === "Invalid token.") {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    window.location.href = "/login";
  }

  if (res.status >= 500 && !data) {
    throw new Error("Server error. Check the Django terminal for details.");
  }

  if (!res.ok) {
    const err = new Error(errorMessage(data, res.status));
    err.status = res.status;
    err.fields = data;
    throw err;
  }
  return data;
}

export const api = {
  login: (creds) => request("/auth/login/", { method: "POST", body: creds }),
  register: (info) => request("/auth/register/", { method: "POST", body: info }),
  logout: () => request("/auth/logout/", { method: "POST" }),

  getEvents: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v)
    ).toString();
    return request(`/events/${qs ? "?" + qs : ""}`);
  },
  getEvent: (id) => request(`/events/${id}/`),
  createEvent: (data) => request("/events/", { method: "POST", body: data }),
  updateEvent: (id, data) => request(`/events/${id}/`, { method: "PUT", body: data }),
  deleteEvent: (id) => request(`/events/${id}/`, { method: "DELETE" }),
  rsvp: (id) => request(`/events/${id}/rsvp/`, { method: "POST" }),
  cancelRsvp: (id) => request(`/events/${id}/rsvp/`, { method: "DELETE" }),
};
