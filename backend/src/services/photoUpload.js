import { createHash } from 'node:crypto';

export const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];

export function matchesPhotoType(bytes, type) {
  if (!Buffer.isBuffer(bytes)) return false;
  if (type === 'image/jpeg') return bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  if (type === 'image/png')
    return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return (
    type === 'image/webp' &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  );
}

export async function uploadPhoto(bytes, type) {
  const {
    CLOUDINARY_CLOUD_NAME: cloud,
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret,
  } = process.env;
  if (!cloud || !key || !secret) return null;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHash('sha256')
    .update('timestamp=' + timestamp + secret)
    .digest('hex');
  const form = new FormData();
  form.set('file', new Blob([bytes], { type }), 'profile-photo');
  form.set('timestamp', timestamp);
  form.set('signature', signature);
  form.set('api_key', key);
  const response = await fetch(
    'https://api.cloudinary.com/v1_1/' + encodeURIComponent(cloud) + '/image/upload',
    { method: 'POST', body: form, signal: AbortSignal.timeout(20000) },
  );
  if (!response.ok) throw Error('Cloudinary upload failed');
  const { secure_url: photo } = await response.json();
  if (typeof photo !== 'string' || !photo.startsWith('https://')) throw Error('Missing photo URL');
  return photo;
}
