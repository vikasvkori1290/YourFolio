import crypto from 'node:crypto';
export const env = process.env,
  port = env.PORT || 3000,
  origin = env.ORIGIN || 'http://localhost:' + port;
export const secret = env.JWT_SECRET || crypto.randomBytes(40).toString('hex');
if (env.NODE_ENV === 'production' && (!env.JWT_SECRET || !env.MONGODB_URI || !env.ORIGIN))
  throw Error('Configure production environment');
export const opts = { httpOnly: true, sameSite: 'lax', secure: origin.startsWith('https') };
