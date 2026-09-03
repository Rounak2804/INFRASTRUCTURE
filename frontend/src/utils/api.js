const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api/v1";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { Accept: "application/json", ...(options.headers || {}) },
  });
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try { detail = (await response.json()).detail || detail; } catch { /* non-JSON response */ }
    throw new Error(detail);
  }
  return response.json();
}

export async function fetchDashboardSummary() {
  return request("/dashboard/summary");
}

export async function fetchProjects(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== "ALL") params.append(key, value);
  });
  return request(`/projects?${params.toString()}`);
}

export async function fetchMapProjects(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.append(key, value);
  });
  return request(`/map/projects?${params.toString()}`);
}

export async function fetchProjectDetails(projectId) {
  return request(`/projects/${encodeURIComponent(projectId)}`);
}

export async function submitFieldUpdate(payload) {
  return request("/field-updates", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function runSimulation(payload) {
  return request("/simulation/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function analyzeCVImages(payload) {
  return request("/ai/analyze-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function queryAIAssistant(query) {
  const cleanQuery = query.trim();
  if (!cleanQuery) throw new Error("Enter a question first.");
  return request("/ai/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: cleanQuery }),
  });
}

export async function fetchAlerts(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== "ALL") params.append(key, value);
  });
  return request(`/alerts?${params.toString()}`);
}

export async function fetchContractors() {
  return request("/contractors");
}

export async function fetchDatabaseTable(table = "projects", page = 1, pageSize = 25) {
  const params = new URLSearchParams({
    table,
    page: String(page),
    page_size: String(pageSize),
  });
  return request(`/database?${params.toString()}`);
}

export async function fetchAnalytics() {
  return request("/analytics");
}
