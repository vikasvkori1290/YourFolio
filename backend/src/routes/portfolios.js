import { findUser, saveUser } from '../repositories/users.js';
import { requireUser } from '../middleware/session.js';
import { Router } from 'express';
import { fail } from '../middleware/errors.js';
import { visibleConnectors } from '../services/connectors.js';

const router = Router();
export default router;
const valid = (s) =>
  typeof s === 'string' &&
  /^[a-z0-9][a-z0-9-]{2,29}$/.test(s) &&
  !['api', 'editor', 'templates', 'dashboard', 'login'].includes(s);
router.get('/name/:slug', async ({ params: { slug }, user }, res) =>
  res.json({ available: valid(slug) && (user?.slug === slug || !(await findUser({ slug }))) }),
);
router.get('/site/:slug', async ({ params: { slug } }, res) =>
  res.json((await findUser({ slug }))?.live || null),
);
router.post('/save', requireUser, async ({ user, body: { draft, slug, action } }, res) => {
  if (!valid(slug) || !draft || typeof draft.name !== 'string' || !Array.isArray(draft.sections))
    return fail(
      res,
      'Choose a 3–30 character address using lowercase letters, numbers or hyphens.',
    );
  if (action === 'publish' && !draft.name.trim()) return fail(res, 'Add your name first.');
  if (user.live && slug !== user.slug) return fail(res, 'Unpublish before changing your address.');
  user.slug = slug;
  const content = { ...draft };
  delete content.activity;
  user.draft = content;
  if (action === 'publish') {
    const activity = visibleConnectors(user.connectors, content.connectorVisibility);
    const publicContent = { ...content };
    delete publicContent.connectorVisibility;
    user.live = activity.length ? { ...publicContent, activity } : publicContent;
  }
  if (action === 'hide') user.live = null;
  try {
    await saveUser(user);
  } catch (e) {
    if (/duplicate|unique/i.test(e.message)) return fail(res, 'Address taken. Choose another.');
    throw e;
  }
  res.json({ published: !!user.live });
});
