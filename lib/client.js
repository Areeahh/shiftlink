// Calls our own API from the browser pages.
// Always returns { ok: true, ...data } or { ok: false, error: "message" }.
export async function api(url, { method = 'GET', body, signal } = {}) {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
      cache: 'no-store',
      signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: data.error || 'Something went wrong. Please try again.' };
    return { ok: true, ...data };
  } catch (e) {
    if (e?.name === 'AbortError') return { ok: false, aborted: true, error: '' };
    return { ok: false, error: 'Cannot reach the server. Is it running?' };
  }
}
