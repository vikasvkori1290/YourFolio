import { fetchProfile } from './profiles.js';

export const platforms = {
  GitHub: ['github.com', ''],
  'Dev.to': ['dev.to', ''],
  Medium: ['medium.com', '@'],
  Hashnode: [null, ''],
  LeetCode: ['leetcode.com', 'u/'],
  Codeforces: ['codeforces.com', 'profile/'],
  'Stack Overflow': ['stackoverflow.com', 'users/'],
  LinkedIn: ['linkedin.com', 'in/'],
};

export function parseProfile(platform, value) {
  if (!Object.hasOwn(platforms, platform) || typeof value !== 'string') return null;
  const [host, prefix] = platforms[platform];
  let handle = value.trim();
  if (handle.startsWith('//')) handle = 'https:' + handle;
  else if (/^[\w.-]+\//.test(handle)) handle = 'https://' + handle;
  if (/^https?:\/\//i.test(handle)) {
    try {
      const url = new URL(handle);
      if (host && url.hostname.replace(/^www\./, '') !== host) return null;
      const path = url.pathname.slice(1);
      if (host && !path.startsWith(prefix)) return null;
      handle = host ? path.slice(prefix.length).split('/')[0] : url.hostname;
    } catch {
      return null;
    }
  }
  if (platform === 'Medium') handle = handle.replace(/^@/, '');
  if (!/^[a-z0-9][a-z0-9_.-]{0,79}$/i.test(handle)) return null;
  if (platform === 'Stack Overflow' && !/^\d+$/.test(handle)) return null;
  if (!host && !/^(?:[a-z0-9]+(?:-[a-z0-9]+)*\.)+[a-z]{2,}$/i.test(handle)) return null;
  return { handle, url: host ? 'https://' + host + '/' + prefix + handle : 'https://' + handle };
}

async function githubCalendar(handle) {
  const response = await fetch('https://github.com/users/' + handle + '/contributions', {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error('GitHub calendar unavailable');
  const cells = [
    ...(await response.text()).matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g),
  ];
  if (!cells.length) throw Error('GitHub calendar unavailable');
  return cells
    .flatMap(([tag, date]) => {
      const level = tag.match(/\bdata-level="([0-4])"/)?.[1];
      return level === undefined ? [] : [{ date, level: Number(level) }];
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-370);
}

export async function refreshConnector(platform, profile) {
  const [activity, calendar] = await Promise.allSettled([
    platform === 'LinkedIn' ? Promise.resolve('') : fetchProfile(platform, profile.handle),
    platform === 'GitHub' ? githubCalendar(profile.handle) : Promise.resolve([]),
  ]);
  return {
    ...profile,
    text: activity.status === 'fulfilled' ? activity.value.slice(0, 12000) : '',
    calendar: calendar.status === 'fulfilled' ? calendar.value : [],
    warning:
      activity.status === 'rejected'
        ? 'Public activity could not be fetched. Try refreshing.'
        : calendar.status === 'rejected'
          ? 'GitHub calendar unavailable. Try refreshing.'
          : '',
    refreshedAt: new Date().toISOString(),
  };
}

export function visibleConnectors(connectors, visibility) {
  return Object.entries(connectors || {}).flatMap(([platform, data]) => {
    const show = visibility?.[platform];
    if (!show?.activity && !show?.heatmap) return [];
    return [
      {
        platform,
        url: data.url,
        text: show.activity ? data.text : '',
        showActivity: show.activity === true,
        calendar: show.heatmap ? data.calendar : [],
      },
    ];
  });
}
