import { PDFParse } from 'pdf-parse';
import { classifyResume } from './resumeAI.js';
import { extractWithKimi, structureWithKimi } from './resumeNim.js';

const headings = [
  [
    'About',
    /^(about( me)?|personal (statement|profile)|profile|summary|objective|professional (profile|summary)|career (objective|summary))$/i,
  ],
  [
    'Education',
    /^(education(al)?( background| qualifications?| (and|&) training)?|academics?|academic (history|qualifications?|background)|qualifications?)$/i,
  ],
  [
    'Experience',
    /^((professional|relevant|work|industry|employment|career) )?(experience(s)?|history|employment|positions held)$/i,
  ],
  [
    'Skills',
    /^((digital|computer|core|technical|professional|key|soft|hard|programming|it|interpersonal|other) )?(skills?( (and|&) (abilities|competencies|tools))?|competenc(ies|es)|tech stack|technologies|expertise|tools)$/i,
  ],
  [
    'Projects',
    /^((personal|featured|key|academic|selected|technical|notable|recent|major|side) )?(projects?|portfolio)( experience)?$/i,
  ],
  ['Languages', /^(language skills|languages( known)?|language proficiency)$/i],
  [
    'Certifications',
    /^(certificates?|certifications?|licenses? (and|&) certifications?|courses?|training|courses (and|&) certifications)$/i,
  ],
  ['Awards', /^(honou?rs( (and|&) awards)?|awards|achievements|awards (and|&) achievements)$/i],
  ['Internships', /^internships?( experience)?$/i],
  ['Volunteering', /^(volunteering|volunteer experience|community service)$/i],
  ['Publications', /^(research( (and|&) publications)?|publications)$/i],
  ['Interests', /^(hobbies|interests|hobbies (and|&) interests)$/i],
  [
    'Contact',
    /^(contact( information| details)?|personal (details|information)|links|social profiles)$/i,
  ],
];
const email = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;
const url = /(?:https?:\/\/|www\.|(?:github|linkedin)\.com\/)[^\s|<>]+/gi;
const rolePattern =
  /\b(developer|engineer|architect|student|designer|analyst|manager|scientist|consultant|specialist|intern|researcher|writer|founder|artist|photographer|programmer|freelancer)\b/i;
const dated =
  /^(?:[[(]?\s*)?(?:\d{1,2}[/. -]){0,2}(?:19|20)\d\d\b|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}/i;
const privateLabel =
  /^(?:phone|mobile|tel(?:ephone)?|address|home address|date of birth|nationality|gender|passport|dob|pin code|marital status)\b/i;

function heading(line, prediction) {
  const clean = line.replace(/[:\s]+$/, '').trim();
  const exact = headings.find(([, pattern]) => pattern.test(clean));
  if (exact) return exact[0];
  if (
    clean.length > 46 ||
    clean.split(' ').length > 6 ||
    /[0-9@,./]/.test(clean) ||
    rolePattern.test(clean)
  )
    return;
  if (/\b(university|college|institute|ltd|inc|school|academy)\b/i.test(clean)) return;
  const threshold = clean.split(' ').length >= 3 ? 0.48 : 0.58;
  if (
    prediction?.score > threshold &&
    prediction.title !== 'Headline' &&
    (/^[A-Z\s&-]+$/.test(clean) || line.endsWith(':'))
  )
    return prediction.title;
}
function formatLines(lines) {
  return lines.reduce((result, line) => {
    if (!result) return line;
    const separator = dated.test(line)
      ? '\n\n'
      : /^[•▪●-]\s/.test(line) || /^[\w &]{2,35}:/.test(line)
        ? '\n'
        : /^[a-z]/.test(line) || /[,&-]$/.test(result)
          ? ' '
          : '\n';
    return result + separator + line;
  }, '');
}

export async function structureResume(text) {
  const normalized = text
    .normalize('NFKC')
    .replace(/\u00ad/g, '')
    .replace(/\[[^\]]*\]\(mailto:([^\s)]+)\)/gi, '$1')
    .replace(/\[([^\]]*)\]\((https?:\/\/[^)]+)\)/g, (_, label, href) =>
      label === href ? href : label + ' ' + href,
    );
  const contact = normalized.match(email)?.[0] || '';
  const links = new Set();
  const lines = [];
  let privateRemoved = false;
  for (const raw of normalized.split(/\r?\n/)) {
    let line = raw.trim().replace(/\s+/g, ' ');
    if (
      !line ||
      /^(?:page\s*)?\d+\s*(?:\/|of)\s*\d+$|^--\s*\d+.*--$|^(?:curriculum vitae|resume|europass|cv)$/i.test(
        line,
      )
    )
      continue;
    const headerContact =
      email.test(line) ||
      privateLabel.test(line) ||
      /^(website|linkedin|github|e-?mail|www\.|https?:)/i.test(line);
    if (headerContact || (lines.length < 2 && !heading(line))) {
      line = line
        .replace(url, (match) => {
          const clean = match.replace(/[.,;)]+$/, '');
          links.add(/^https?:/i.test(clean) ? clean : 'https://' + clean);
          return '';
        })
        .replace(email, '');
    }
    for (let part of line.split(/\s*\|\s*/)) {
      part = part
        .trim()
        .replace(/^(?:website|linkedin|github|e-?mail(?: address)?|portfolio|web)\s*:\s*/i, '')
        .trim();
      if (!part || /^(?:github|linkedin|website|email)$/i.test(part)) continue;
      if (
        privateLabel.test(part) ||
        /\(home\)|\(mobile\)/i.test(part) ||
        (/^[+()\d\s.-]{9,}$/.test(part) && !dated.test(part))
      ) {
        privateRemoved = true;
        continue;
      }
      const inline = part.match(/^([^:]{2,45}):\s*(.+)$/);
      if (inline && heading(inline[1])) lines.push(inline[1], inline[2]);
      else lines.push(part);
    }
  }
  const predictions = await classifyResume(lines.filter((line) => line.length < 180));
  const sections = new Map();
  function add(title, line) {
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title).push(line);
  }
  let name = '',
    role = '',
    current = '',
    summary = [];
  for (const line of lines) {
    const prediction = predictions?.get(line);
    const title = heading(line, prediction);
    if (title) {
      current = title;
      continue;
    }
    if (!name && !current && line.length <= 75 && !dated.test(line)) {
      name = line.replace(/^(full )?name\s*:\s*/i, '');
      continue;
    }
    if (line === name) continue;
    if (current === 'Contact') {
      privateRemoved = true;
      continue;
    }
    if (current === 'About') {
      summary.push(line);
      continue;
    }
    if (current) {
      add(current, line);
      continue;
    }
    if (/^(?:i |i'm |i’m |my |as a )/i.test(line)) {
      summary.push(line);
      continue;
    }
    if (
      !role &&
      line.length < 90 &&
      !dated.test(line) &&
      !/[.!?]$/.test(line) &&
      !/\b(degree|university|b\.?tech)\b/i.test(line) &&
      (rolePattern.test(line) || (prediction?.title === 'Headline' && prediction.score > 0.47))
    ) {
      role = line;
      continue;
    }
    if (prediction?.score > 0.38 && !['About', 'Headline'].includes(prediction.title))
      add(prediction.title, line);
    else if (line.length > 45 || summary.length) summary.push(line);
    else add('Additional information', line);
  }
  if (links.size) sections.set('Links', [...links]);
  const education = sections.get('Education') || [];
  const degree = education.find((line) =>
    /\b(?:b\.?\s?tech|bachelor|master|b\.?sc|m\.?tech|engineering|university)\b/i.test(line),
  );
  const studying =
    degree && education.some((line) => /\b(current|present|ongoing|pursuing)\b/i.test(line));
  if (!role) {
    const experience = sections
      .get('Experience')
      ?.find((line) => rolePattern.test(line) && line.length < 80 && !dated.test(line));
    role = studying
      ? /computer science/i.test(degree)
        ? 'Computer Science Student'
        : 'Student'
      : experience || '';
  }
  let bio = summary.join(' ').trim();
  if (!bio && studying) {
    const subject = degree.split(/\s+[–—-]\s*|\s*[–—]$/)[0].trim();
    const school = education.find(
      (line) =>
        line !== degree &&
        /\b(university|college|institute)\b/i.test(line) &&
        line.length < 85 &&
        !/[:()]/.test(line),
    );
    const tidy = (value) =>
      value === value.toUpperCase()
        ? value
            .toLowerCase()
            .replace(/\b\w/g, (c) => c.toUpperCase())
            .replace(/\bB\.?Tech\b/i, 'B.Tech')
            .replace(/\bAnd\b/g, 'and')
        : value;
    bio = 'Currently studying ' + tidy(subject) + (school ? ' at ' + tidy(school) : '') + '.';
  }
  if (!summary.length) {
    const skills = sections.get('Skills')?.[0]?.replace(/^(?:skills|technologies|tools):\s*/i, '');
    if (skills && skills.length < 105 && !/https?:|@/.test(skills)) {
      bio = (bio + ' Skills include ' + skills.replace(/[.;]$/, '') + '.').trim();
    }
  }
  return {
    name,
    role,
    contact,
    bio,
    sections: [...sections].map(([title, entries]) => ({
      title,
      text: title === 'Links' ? entries.join('\n') : formatLines(entries),
    })),
    importInfo: { ai: Boolean(predictions), privateRemoved },
  };
}

export async function parseResume(data, { useKimi = false } = {}) {
  const pdf = new PDFParse({ data });
  try {
    const { pages, total } = await pdf.getText({ parseHyperlinks: true });
    let text = pages.map((page) => page.text).join('\n');
    const key = process.env.NVIDIA_API_KEY?.trim();
    const cloud = key && useKimi;
    let extraction = 'local';
    if (cloud) {
      try {
        text = await extractWithKimi(pdf, total, key);
        extraction = 'kimi-vision';
      } catch {
        // Fall back to the PDF text layer if hosted extraction is unavailable.
      }
    }
    if (!text.trim()) return null;
    if (Buffer.byteLength(text) > 100000)
      throw Object.assign(Error('Resume too large'), { status: 413 });
    if (cloud) {
      try {
        const result = await structureWithKimi(text, key);
        result.importInfo.extraction = extraction;
        return result;
      } catch {
        const result = await structureResume(text);
        result.importInfo.extraction = extraction;
        result.importInfo.kimiUnavailable = true;
        return result;
      }
    }
    return await structureResume(text);
  } finally {
    await pdf.destroy();
  }
}
