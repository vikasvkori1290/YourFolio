import { origin, secret, opts, env } from '../config/environment.js';
import { findUser } from '../repositories/users.js';

import jwt from 'jsonwebtoken';
export async function session(req, res, next) {
  const allowedOrigins = [origin];
  if (env.NODE_ENV === 'development') allowedOrigins.push('http://localhost:5173');
  if (req.method === 'POST' && req.headers.origin && !allowedOrigins.includes(req.headers.origin))
    return res.sendStatus(403);
  const token = req.cookies.session;
  if (!token) return next();
  let payload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    return next();
  }
  req.user = await findUser({ _id: payload.id });
  next();
}
export const requireUser = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: 'Please sign in again.' });
export const login = (res, id) =>
  res.cookie('session', jwt.sign({ id }, secret, { expiresIn: '30d' }), {
    ...opts,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
