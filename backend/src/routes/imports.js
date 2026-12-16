import { raw, Router } from 'express';
import { parseResume } from '../services/resume.js';
import { fetchProfile } from '../services/profiles.js';
import { fail } from '../middleware/errors.js';

const router = Router();
export default router;

router.post('/pdf', raw({ type: 'application/pdf', limit: '10mb' }), async (req, res) => {
  const fields = await parseResume(req.body);
  if (!fields) return fail(res, 'No text found. Use a text-based PDF.');
  res.json(fields);
});
router.get('/import/:platform/:handle', async ({ params: { platform, handle } }, res) => {
  if (!/^[\w.-]{1,80}$/.test(handle)) return fail(res, 'Enter a profile handle.');
  const text = await fetchProfile(platform, handle);
  if (!text) return fail(res, 'No public entries found.');
  res.json({ title: platform, text });
});
