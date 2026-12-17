export async function api(url, data) {
  const file = data instanceof File;
  const r = await fetch(
    '/api/' + url,
    data
      ? {
          method: 'POST',
          headers: {
            'Content-Type': file
              ? url === 'photo'
                ? data.type
                : 'application/pdf'
              : 'application/json',
          },
          body: file ? data : JSON.stringify(data),
        }
      : {},
  );
  const value = await r.json().catch(() => null);
  if (!r.ok) throw Error(value?.error || 'Request failed. Try again later.');
  return value;
}
