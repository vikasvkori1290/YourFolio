import { promisify } from 'node:util';
import { rateLimit } from 'express-rate-limit';
import { env, origin, opts } from '../config/environment.js';
import { login } from '../middleware/session.js';
import { findUser, createUser } from '../repositories/users.js';
import { json } from '../services/http.js';
import { Router } from 'express';
import { fail } from '../middleware/errors.js';

import crypto from 'node:crypto';
const router = Router();
export default router;
const providers = ['google', 'github'].filter(
  (provider) => env[provider.toUpperCase() + '_ID'] && env[provider.toUpperCase() + '_SECRET'],
);
router.get('/me', ({ user }, res) =>
  res.json({
    providers,
    resumeProvider: process.env.NVIDIA_API_KEY?.trim() ? 'kimi' : 'local',
    account: user
      ? {
          draft: user.draft,
          connectors: user.connectors || {},
          slug: user.slug,
          published: !!user.live,
        }
      : null,
  }),
);
router.post('/logout', (_, res) => res.clearCookie('session', opts).json({}));
router.post(
  '/auth',
  rateLimit({ windowMs: 60000, limit: 12 }),
  async ({ body: { email, password, signup } }, res) => {
    if (
      typeof email !== 'string' ||
      !/^[^@\s]+@[^@\s]+\.\S+$/.test(email) ||
      typeof password !== 'string' ||
      password.length < 8
    )
      return fail(res, 'Enter a valid email and at least 8 password characters.');
    const id = 'email:' + email.toLowerCase(),
      user = await findUser({ _id: id }),
      salt = user?.hash.split('.')[0] || crypto.randomUUID();
    const hash = salt + '.' + (await promisify(crypto.scrypt)(password, salt, 64)).toString('hex');
    if (signup && !user) await createUser({ _id: id, hash });
    else if (signup || !user || !crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(user.hash)))
      return fail(res, signup ? 'Email already registered.' : 'Incorrect email or password.');
    login(res, id).json({});
  },
);
router.get('/oauth/:provider', async (req, res) => {
  const provider = req.params.provider,
    isGoogle = provider === 'google';
  if (!providers.includes(provider)) return res.sendStatus(404);
  const client_id = env[provider.toUpperCase() + '_ID'],
    redirect_uri = origin + req.baseUrl + req.path;
  if (!req.query.code) {
    if (req.query.error) return res.redirect('/');
    const state = crypto.randomUUID();
    res.cookie('state', state, { ...opts, maxAge: 600000 });
    return res.redirect(
      (isGoogle
        ? 'https://accounts.google.com/o/oauth2/v2/auth?'
        : 'https://github.com/login/oauth/authorize?') +
        new URLSearchParams({
          client_id,
          redirect_uri,
          state,
          response_type: 'code',
          scope: isGoogle ? 'openid profile' : 'read:user',
        }),
    );
  }
  if (!req.query.state || req.query.state !== req.cookies.state) return res.sendStatus(403);
  res.clearCookie('state');
  const token = await json(
    isGoogle
      ? 'https://oauth2.googleapis.com/token'
      : 'https://github.com/login/oauth/access_token',
    {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams({
        client_id,
        redirect_uri,
        client_secret: env[provider.toUpperCase() + '_SECRET'],
        code: req.query.code,
        grant_type: 'authorization_code',
      }),
    },
  );
  const who = await json(
    isGoogle ? 'https://openidconnect.googleapis.com/v1/userinfo' : 'https://api.github.com/user',
    { headers: { Authorization: 'Bearer ' + token.access_token } },
  );
  if (!(who.sub || who.id)) return res.sendStatus(403);
  const id = provider + ':' + (who.sub || who.id);
  if (!(await findUser({ _id: id }))) await createUser({ _id: id });
  login(res, id).redirect('/editor');
});
