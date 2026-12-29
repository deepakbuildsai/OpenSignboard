/** Calls the API and returns { ok, error, fields, ...data }. Never throws. */
export async function send(method, path, body) {
  try {
    const isFile = body instanceof Blob;
    const response = await fetch(`/api/${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': isFile ? 'application/octet-stream' : 'application/json' },
      body: body === undefined ? undefined : isFile ? body : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401 && path.startsWith('admin/')) return { ok: false, error: 'You were signed out. Open the admin in a new tab, sign in, then come back and save.', fields: {} };
    if (!response.ok) return { ok: false, needsCode: data.needsCode, error: data.error || 'Something went wrong. Please try again.', fields: data.fields || {} };
    return { ...data, ok: true };
  } catch {
    return { ok: false, error: 'No connection to the website. Check your internet and try again.', fields: {} };
  }
}
