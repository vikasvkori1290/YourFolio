import { useState } from 'react';
import { platforms } from '../data/portfolio.js';
import { api } from '../services/api.js';

function ConnectorForm({ platform, initial }) {
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial?.url || '');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  async function update(disconnect = false) {
    setBusy(true);
    setStatus('');
    try {
      const result = await api('connectors', { platform, value, disconnect });
      setSaved(result);
      setValue(result?.url || '');
      setStatus(result?.warning || (result ? 'Profile saved.' : 'Profile disconnected.'));
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="rounded-xl border border-[#dce4db] bg-white p-4"
      onSubmit={(e) => {
        e.preventDefault();
        update();
      }}
    >
      <label className="block font-semibold">
        {platform}
        <input
          required
          className="mt-2 block w-full rounded-md border border-[#cbd7ce] p-2 text-sm"
          placeholder={
            platform === 'Hashnode'
              ? 'Publication domain'
              : platform === 'Stack Overflow'
                ? 'Profile URL or numeric ID'
                : 'Profile URL or username'
          }
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button className="btn" disabled={busy}>
          {busy
            ? 'Fetching…'
            : saved
              ? value === saved.url
                ? 'Refresh'
                : 'Update profile'
              : 'Connect'}
        </button>
        {saved && (
          <button type="button" disabled={busy} onClick={() => update(true)}>
            Disconnect
          </button>
        )}
      </div>
      <p className="mt-2 text-sm" role="status">
        {status || (saved ? 'Connected' : '')}
      </p>
    </form>
  );
}
export function ConnectorSettings({ connectors }) {
  return (
    <section>
      <h2>Connected profiles</h2>
      <p className="my-4">
        Connect any of these profiles to import public activity. Choose what visitors see in the
        editor’s Connect tab, then publish. LinkedIn supports a profile link.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((platform) => (
          <ConnectorForm key={platform} platform={platform} initial={connectors?.[platform]} />
        ))}
      </div>
    </section>
  );
}
