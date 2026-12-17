export const isProjects = (section) =>
  Array.isArray(section.projects) ||
  /\b(projects?|github|repositories|case studies|selected work)\b/i.test(section.title);
export function webUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return '';
  try {
    return new URL(value).href;
  } catch {
    return '';
  }
}
export function linksIn(text) {
  return [
    ...new Set(
      (
        text.match(
          /(?:https?:\/\/|(?:www\.|github\.com\/|gitlab\.com\/|linkedin\.com\/))[^\s|<>"']+/gi,
        ) || []
      )
        .map((raw) => {
          const link = raw.replace(/[.,;:)]+$/, '');
          return webUrl(/^https?:/i.test(link) ? link : 'https://' + link);
        })
        .filter(Boolean),
    ),
  ];
}

export const emptyProject = {
  name: '',
  description: '',
  stack: '',
  date: '',
  demo: '',
  source: '',
  image: '',
};
const repository = /^https?:\/\/(?:www\.)?(github\.com|gitlab\.com|bitbucket\.org)\//i;
const dateStart =
  /^(?:\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{4}(?:-\d{2}-\d{2})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4})(?=\s|$)/i;

export function splitDatedEntry(entry) {
  const [first, ...lines] = entry.trim().split(/\r?\n/);
  if (!dateStart.test(first)) {
    const date = dateStart.test(lines[0]?.trim() || '') ? lines.shift().trim() : '';
    return { date, title: first, details: lines.join('\n') };
  }
  const title = lines.shift()?.trim() || '';
  // Older CV imports sometimes joined a title and its description onto one line.
  const boundary = title.match(
    /(?:,\s*(?=(?:MERN|MEAN|tech stack)\b)|\s+(?=(?:Generated|Building|Built|Developed|Created|Implemented|Designed)\b))/,
  );
  const end = boundary?.index ?? title.length;
  return {
    date: first,
    title: title.slice(0, end),
    details: [title.slice(end + (boundary?.[0].length || 0)), ...lines].filter(Boolean).join('\n'),
  };
}

export function projectsFor(section) {
  if (Array.isArray(section.projects))
    return section.projects.map((project) => {
      if (!dateStart.test(project.name)) return project;
      const entry = splitDatedEntry(project.name + '\n' + project.description);
      return {
        ...project,
        name: entry.title || '',
        description: entry.details,
        date: project.date || entry.date,
      };
    });
  return section.text
    .trim()
    .split(/\n\s*\n|\n(?=(?:project\s*(?:\d+\s*)?[:–-]|\d+\.\s+[A-Z]|[^\n]{2,65}\s[—–]\s[^\n]))/i)
    .filter(Boolean)
    .map((block) => {
      const links = linksIn(block);
      const source = links.find((url) => repository.test(url)) || '';
      const demo = links.find((url) => url !== source && !repository.test(url)) || '';
      const stack =
        block.match(
          /^(?:tech(?:nologies)?(?: stack)?|built with|tools|stack)\s*:\s*(.+)$/im,
        )?.[1] || '';
      const entry = splitDatedEntry(block);
      const lines = (entry.date ? [entry.title, entry.details].join('\n') : block)
        .replace(/^(?:project\s*\d*\s*[:–-]|\d+\.)\s*/i, '')
        .split(/\n|\s[—–·|]\s/);
      const first = lines.shift().trim();
      const name =
        first.length <= 100 && !/^https?:/i.test(first)
          ? first
          : source
            ? new URL(source).pathname.split('/').filter(Boolean).at(-1)
            : 'Project';
      const description = (name === first ? lines.join('\n') : entry.date ? entry.details : block)
        .split('\n')
        .filter((line) => !line.endsWith(': ' + stack) || !stack)
        .filter((line) => {
          const urls = linksIn(line);
          return !(
            urls.length === 1 &&
            [source, demo].includes(urls[0]) &&
            /^(?:(?:live demo|demo|website|code|source|github|link|repo)\s*[:–-]?\s*)?(?:https?:\/\/|github\.com\/)\S+$/i.test(
              line.trim(),
            )
          );
        })
        .join('\n')
        .trim();
      return { ...emptyProject, name, description, source, demo, stack, date: entry.date };
    });
}
