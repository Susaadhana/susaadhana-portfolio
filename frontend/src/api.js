const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";
let csrfToken = "";
export async function refreshCsrf() {
  const r = await fetch(`${API}/csrf`, {credentials:"include"});
  const d = await r.json(); csrfToken = d.csrfToken;
}
export async function api(path, options={}) {
  if (!csrfToken) await refreshCsrf();
  const headers = {"Content-Type":"application/json", ...(options.headers||{})};
  if (!["GET","HEAD","OPTIONS"].includes((options.method||"GET").toUpperCase())) headers["X-CSRFToken"] = csrfToken;
  const response = await fetch(`${API}${path}`, {...options, headers, credentials:"include"});
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
