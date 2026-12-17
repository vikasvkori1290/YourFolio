import { useState } from 'react';
import { platforms } from '../data/portfolio.js';
import { api } from '../services/api.js';

export function ConnectPanel({ busy, run, onConnect }) {
  const [platform, setPlatform] = useState('GitHub');
  const [value, setValue] = useState('');

  function connect(event) {
    event.preventDefault();
    run(async () => {
      const profile = await api('connectors', { platform, value: value.trim() });
      onConnect(platform, profile);
      setValue('');
    });
  }

  return (
    <form className="grid gap-3" onSubmit={connect}>
      <label>
        Platform
        <select
          value={platform}
          onChange={(event) => {
            setPlatform(event.target.value);
            setValue('');
          }}
        >
          {platforms.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        {platform === 'Hashnode' ? 'Publication URL or domain' : 'Profile URL or handle'}
        <input
          required
          placeholder={platform === 'Stack Overflow' ? 'Profile URL or numeric ID' : 'https://…'}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </label>
      <button className="btn" disabled={!value.trim() || busy}>
        {busy ? 'Connecting…' : 'Connect ' + platform}
      </button>
    </form>
  );
}
