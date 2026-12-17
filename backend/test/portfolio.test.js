import assert from 'node:assert/strict';
import { once } from 'node:events';
process.env.NODE_ENV = 'test';
process.env.PORT = '0';
delete process.env.MONGODB_URI;
const { server } = await import('../src/server.js');
await once(server, 'listening');
let cookie = '';
async function request(path, data, expected = 200) {
  const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
    method: data ? 'POST' : 'GET',
    headers: { cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  assert.equal(r.status, expected);
  cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie;
  return r.json();
}
try {
  const account = { email: 'sample@example.com', password: 'pass-test-785' };
  await request('auth', { ...account, signup: true });
  const draft = { name: 'Sample', sections: [] },
    slug = 'sample';
  await request('save', { draft, slug, action: 'draft' });
  assert.equal(await request('site/sample'), null);
  await request('save', { draft, slug, action: 'publish' });
  await request('save', { draft: { ...draft, name: 'Private' }, slug, action: 'draft' });
  assert.deepEqual(await request('site/sample'), draft);
  await request('logout', {});
  await request('save', { draft, slug }, 401);
  await request('auth', { ...account, email: 'other@example.com', signup: true });
  await request('save', { draft, slug }, 400);
  await request('auth', account);
  await request(
    'connectors',
    { platform: 'LinkedIn', value: 'https://example.com/in/sample' },
    400,
  );
  await request('connectors', {
    platform: 'LinkedIn',
    value: 'https://www.linkedin.com/in/sample',
  });
  assert.equal((await request('me')).account.connectors.LinkedIn.handle, 'sample');
  assert.equal((await request('site/sample')).activity, undefined);
  await request('save', {
    draft: { ...draft, connectorVisibility: { LinkedIn: { activity: true } } },
    slug,
    action: 'publish',
  });
  assert.equal((await request('site/sample')).activity[0].url, 'https://linkedin.com/in/sample');
  await request('connectors', { platform: 'LinkedIn', disconnect: true });
  assert.equal((await request('me')).account.connectors.LinkedIn, undefined);
  assert.equal((await request('site/sample')).activity.length, 1);
  await request('save', { draft, slug, action: 'publish' });
  assert.equal((await request('site/sample')).activity, undefined);
  await request('save', { draft, slug, action: 'hide' });
  assert.equal(await request('site/sample'), null);
  console.log('Passed account, publishing, private draft, ownership and unpublish tests');
} finally {
  server.close();
}
