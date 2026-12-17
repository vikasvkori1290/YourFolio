import { env } from '../config/environment.js';
import { User } from '../models/User.js';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import mongoose from 'mongoose';
let get, save, create, setConnector;
if (env.MONGODB_URI) {
  await mongoose.connect(env.MONGODB_URI);
  await User.init();
  get = (q) => User.findOne(q).lean();
  save = (u) =>
    User.updateOne({ _id: u._id }, { $set: { slug: u.slug, draft: u.draft, live: u.live } });
  setConnector = (id, platform, data) =>
    User.updateOne(
      { _id: id },
      [
        {
          $set: {
            connectors: {
              $setField: {
                field: platform,
                input: { $ifNull: ['$connectors', {}] },
                value: data ? { $literal: data } : '$' + '$REMOVE',
              },
            },
          },
        },
      ],
      { updatePipeline: true },
    );
  create = (u) => User.create(u);
} else {
  const { DatabaseSync } = await import('node:sqlite');
  const directory = new URL('../../data/', import.meta.url);
  if (env.NODE_ENV !== 'test') mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(
    env.NODE_ENV === 'test' ? ':memory:' : fileURLToPath(new URL('local.db', directory)),
  );
  db.exec('CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,slug TEXT UNIQUE,data TEXT)');
  get = (q) =>
    JSON.parse(
      db
        .prepare('SELECT data FROM users WHERE ' + (q._id ? 'id' : 'slug') + '=?')
        .get(q._id || q.slug)?.data || 'null',
    );
  create = (u) => db.prepare('INSERT INTO users VALUES(?,?,?)').run(u._id, null, JSON.stringify(u));
  save = (u) =>
    db
      .prepare('UPDATE users SET slug=?,data=? WHERE id=?')
      .run(
        u.slug || null,
        JSON.stringify({ ...get({ _id: u._id }), slug: u.slug, draft: u.draft, live: u.live }),
        u._id,
      );
  setConnector = (id, platform, data) => {
    const user = get({ _id: id });
    const connectors = { ...user.connectors };
    if (data) connectors[platform] = data;
    else delete connectors[platform];
    db.prepare('UPDATE users SET data=? WHERE id=?').run(
      JSON.stringify({ ...user, connectors }),
      id,
    );
  };
}
export { setConnector, get as findUser, save as saveUser, create as createUser };
