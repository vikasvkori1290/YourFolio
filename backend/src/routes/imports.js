import { raw, Router } from 'express';
import { parseResume } from '../services/resume.js';
import { fetchProfile } from '../services/profiles.js';
import { fail } from '../middleware/errors.js';
import { setConnector } from '../repositories/users.js';
import { parseProfile, platforms, refreshConnector } from '../services/connectors.js';
import { matchesPhotoType, photoTypes, uploadPhoto } from '../services/photoUpload.js';

const router = Router();
export default router;

router.post('/photo', raw({ type: photoTypes, limit: '5mb' }), async (req, res) => {
  const type = req.headers['content-type'];
  if (!matchesPhotoType(req.body, type)) return fail(res, 'Choose a JPEG, PNG, or WebP image.');
  try {
    const photo = await uploadPhoto(req.body, type);
    if (!photo)
      return res.status(503).json({ error: 'Photo uploads need Cloudinary configuration.' });
    return res.json({ photo });
  } catch {
    return res.status(502).json({ error: 'Cloudinary could not upload the photo. Try again.' });
  }
});

router.post('/connectors', async ({ user, body }, res) => {
  const { platform, value, disconnect } = body ?? {};
  if (!Object.hasOwn(platforms, platform)) return fail(res, 'Unknown platform.');
  if (disconnect) {
    await setConnector(user._id, platform, null);
    return res.json(null);
  }
  const profile = parseProfile(platform, value);
  if (!profile) return fail(res, 'Enter a valid profile URL or handle.');
  const result = await refreshConnector(platform, profile);
  const previous = user.connectors?.[platform];
  if (previous?.handle === result.handle && result.warning) {
    result.text ||= previous.text;
    if (!result.calendar.length) result.calendar = previous.calendar;
  }
  await setConnector(user._id, platform, result);
  res.json(result);
});

router.post('/pdf', raw({ type: 'application/pdf', limit: '10mb' }), async (req, res) => {
  const fields = await parseResume(req.body, { useKimi: req.query.provider === 'kimi' });
  if (!fields)
    return fail(
      res,
      'No text found. For scanned PDFs, enable Kimi or upload a PDF with selectable text.',
    );
  res.json(fields);
});
router.get('/import/:platform/:handle', async ({ params: { platform, handle } }, res) => {
  if (!/^[\w.-]{1,80}$/.test(handle)) return fail(res, 'Enter a profile handle.');
  const text = await fetchProfile(platform, handle);
  if (!text) return fail(res, 'No public entries found.');
  res.json({ title: platform, text });
});
