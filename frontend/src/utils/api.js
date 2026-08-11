const API_BASE = "http://localhost:8000/api/v1";

export async function fetchDashboardSummary() {
  const res = await fetch(`${API_BASE}/dashboard/summary`);
  if (!res.ok) throw new Error("Failed to fetch dashboard summary");
  return res.json();
}

export async function fetchProjects(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.append("status", filters.status);
  if (filters.district) params.append("district", filters.district);
  if (filters.category) params.append("category", filters.category);
  if (filters.search) params.append("search", filters.search);

  const res = await fetch(`${API_BASE}/projects?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  return res.json();
}

export async function fetchProjectDetails(projectId) {
  const res = await fetch(`${API_BASE}/projects/${projectId}`);
  if (!res.ok) throw new Error("Failed to fetch project details");
  return res.json();
}

export async function submitFieldUpdate(payload) {
  const res = await fetch(`${API_BASE}/field-updates`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to submit field update");
  return res.json();
}

export async function runSimulation(payload) {
  const res = await fetch(`${API_BASE}/simulation/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to run simulation");
  return res.json();
}

export async function analyzeCVImages(payload) {
  const res = await fetch(`${API_BASE}/ai/analyze-image`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to analyze images");
  return res.json();
}

export async function queryAIAssistant(query) {
  const res = await fetch(`${API_BASE}/ai/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query })
  });
  if (!res.ok) throw new Error("Failed to execute query");
  return res.json();
}

export async function fetchAlerts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.severity) params.append("severity", filters.severity);
  if (filters.district) params.append("district", filters.district);

  const res = await fetch(`${API_BASE}/alerts?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch alerts");
  return res.json();
}

export async function fetchContractors() {
  const res = await fetch(`${API_BASE}/contractors`);
  if (!res.ok) throw new Error("Failed to fetch contractors");
  return res.json();
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE}/analytics`);
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json();
}
