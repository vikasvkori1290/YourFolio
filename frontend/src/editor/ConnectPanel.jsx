import { useState } from 'react';
import { platforms } from '../data/portfolio.js';
import { api } from '../services/api.js';

export function ConnectPanel({ busy, run, patch, sections, setTab, setMessage }) {
  const [platform, setPlatform] = useState('GitHub'),
    [handle, setHandle] = useState('');
  return (
    <>
      {' '}
      <p>Import a snapshot of public work or add a profile link. Repeat to refresh a section.</p>
      <select
        value={platform}
        onChange={(e) => {
          setPlatform(e.target.value);
          setHandle('');
        }}
      >
        {platforms.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </select>
      <input
        placeholder={
          platform === 'Stack Overflow'
            ? 'Numeric user ID'
            : platform === 'Hashnode'
              ? 'Blog domain'
              : 'Username'
        }
        value={handle}
        onChange={(e) => setHandle(e.target.value.trim())}
      />
      <button
        className="btn"
        disabled={!handle || busy}
        onClick={() =>
          run(async () => {
            const link = [
              'github.com/',
              'dev.to/',
              'medium.com/@',
              '',
              'leetcode.com/u/',
              'codeforces.com/profile/',
              'stackoverflow.com/users/',
              'www.linkedin.com/in/',
            ][platforms.indexOf(platform)];
            const url = 'https://' + link + handle;
            if (!/^[\w.-]+$/.test(handle)) throw Error('Use a handle or domain only.');
            let s = { title: platform, text: url };
            if (platform !== 'LinkedIn') {
              try {
                s = await api(
                  'import/' + encodeURIComponent(platform) + '/' + encodeURIComponent(handle),
                );
              } catch (e) {
                if (!confirm('Import unavailable. Add a profile link instead?')) throw e;
              }
            }
            patch({ sections: [...sections.filter((x) => x.title !== platform), s] });
            setTab(0);
            setMessage('Added ' + platform);
          })
        }
      >
        {platform === 'LinkedIn' ? 'Add link' : 'Import'}
      </button>
    </>
  );
}
