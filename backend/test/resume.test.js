import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { parseResume, structureResume } from '../src/services/resume.js';

const hasModel = existsSync(
  new URL('../data/models/Xenova/all-MiniLM-L6-v2/onnx/model_quantized.onnx', import.meta.url),
);

// Build a small text PDF with no personal data or external fixtures.
function fixture(lines) {
  const stream =
    'BT /F1 11 Tf 40 750 Td 17 TL ' + lines.map((line) => '(' + line + ') Tj T*').join(' ') + ' ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((obj, i) => {
    const offset = pdf.length;
    pdf += i + 1 + ' 0 obj\n' + obj + '\nendobj\n';
    return String(offset).padStart(10, '0') + ' 00000 n \n';
  });
  const start = pdf.length;
  return Buffer.from(
    pdf +
      'xref\n0 6\n0000000000 65535 f \n' +
      offsets.join('') +
      'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' +
      start +
      '\n%%EOF',
  );
}

test('PDF import keeps Europass contact lines out of the headline and bio', async () => {
  const pdf = fixture([
    'Alex Morgan',
    'Phone: +1 555 123 4567 | Email address: alex@example.com | Website: https://example.com',
    'https://github.com/example | Address: 99 Home Street',
    'EDUCATION & TRAINING',
    '15/09/2024 - Current - CITY',
    'B.TECH, COMPUTER SCIENCE AND ENGINEERING',
    'EXAMPLE UNIVERSITY',
    'CGPA: 8.6/10',
    'DIGITAL SKILLS',
    'React, JavaScript, MongoDB',
    'PROJECTS',
    'A portfolio builder',
    'WORK EXPERIENCE',
    'Engineering intern',
    'LANGUAGE SKILLS',
    'English',
  ]);
  const result = await parseResume(pdf);
  assert.equal(result.importInfo.ai, hasModel);
  assert.equal(result.name, 'Alex Morgan');
  assert.equal(result.contact, 'alex@example.com');
  assert.equal(result.role, 'Computer Science Student');
  assert.match(result.bio, /Example University/);
  assert.doesNotMatch(JSON.stringify(result), /Home Street|555 123/);
  assert.deepEqual(
    result.sections.map((s) => s.title),
    ['Education', 'Skills', 'Projects', 'Experience', 'Languages', 'Links'],
  );
  assert.match(result.sections.at(-1).text, /github.com/);
});
test('preserves headline and summary and handles inline headings', async () => {
  const cv = await structureResume(
    'Alex Morgan\nFrontend Developer\nABOUT ME\nI build accessible apps.\nSkills: React, CSS\nCertifications: Web fundamentals',
  );
  assert.equal(cv.bio, 'I build accessible apps.');
  assert.equal(cv.role, 'Frontend Developer');
  assert.equal(cv.sections[0].text, 'React, CSS');
});
test('MiniLM maps unfamiliar section headings', { skip: !hasModel }, async () => {
  const cv = await structureResume(
    'Alex Morgan\nWHAT I HAVE BUILT\nPortfolio app\nTECHNICAL PROFICIENCIES\nJavaScript, React',
  );
  assert.deepEqual(
    cv.sections.map((s) => s.title),
    ['Projects', 'Skills'],
  );
});
