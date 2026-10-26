export async function apiRequest(path, options = {}) {
  let session = null;
  try {
    session = JSON.parse(window.localStorage.getItem('sakhisetu-auth') || 'null');
  } catch {
    session = null;
  }

  const headers = new Headers(options.headers || {});
  if (session?.token) headers.set('Authorization', `Bearer ${session.token}`);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const response = await fetch(`/api${path}`, { ...options, headers });
  const responseText = await response.text();
  let result = null;
  try {
    result = responseText ? JSON.parse(responseText) : null;
  } catch {
    result = null;
  }
  if (!response.ok) {
    throw new Error(result?.message || `Request failed (HTTP ${response.status})`);
  }
  return result;
}
