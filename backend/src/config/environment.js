import crypto from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
export const env = process.env,
  port = env.PORT || 3000,
  origin =
    env.ORIGIN || (env.VERCEL_URL ? 'https://' + env.VERCEL_URL : 'http://localhost:' + port);
if (env.NODE_ENV === 'production' && (!env.JWT_SECRET || !env.MONGODB_URI || !env.ORIGIN))
  throw Error('Configure production environment');

function localSessionKey() {
  const directory = new URL('../../data/', import.meta.url);
  const file = new URL('session-key', directory);
  mkdirSync(directory, { recursive: true });
  try {
    writeFileSync(file, crypto.randomBytes(40).toString('hex'), { flag: 'wx', mode: 0o600 });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  return readFileSync(file, 'utf8');
}

export const secret =
  env.JWT_SECRET ||
  (env.NODE_ENV === 'test' ? crypto.randomBytes(40).toString('hex') : localSessionKey());
export const opts = { httpOnly: true, sameSite: 'lax', secure: origin.startsWith('https') };
