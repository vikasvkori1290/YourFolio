export async function json(url, options = {}) {
  const r = await fetch(url, { signal: AbortSignal.timeout(9000), ...options });
  if (!r.ok) throw Error('Provider unavailable');
  return r.json();
}
