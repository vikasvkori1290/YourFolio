import { CopyLink } from '../components/ui/CopyLink.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import {
  ColorSelector,
  ColorSelectorLabel,
  ColorSelectorList,
  ColorSelectorItem,
} from '../components/ui/ColorSelector.jsx';
import { useState } from 'react';
import { query } from '../navigation.js';
import { blank, themes } from '../data/portfolio.js';
import { api } from '../services/api.js';
import { ArrowUpRight } from 'lucide-react';
import { ContentPanel } from '../editor/ContentPanel.jsx';
import { ConnectPanel } from '../editor/ConnectPanel.jsx';
import { Gallery } from '../components/Gallery.jsx';
import { Portfolio } from '../components/Portfolio.jsx';
import { AppearanceControls } from '../editor/AppearanceControls.jsx';

const activityLabels = {
  GitHub: 'Show profile and repositories',
  LinkedIn: 'Show profile link',
  'Dev.to': 'Show profile and articles',
  Medium: 'Show profile and articles',
  Hashnode: 'Show publication and posts',
  LeetCode: 'Show profile and solved counts',
  Codeforces: 'Show profile and contest rating',
  'Stack Overflow': 'Show profile and reputation',
};

export function Editor({ account, run, busy, error, resumeProvider }) {
  const requestedTheme = Number(query.get('theme') ?? account.draft?.theme ?? sessionStorage.theme);
  const selectedTheme =
    Number.isInteger(requestedTheme) && themes[requestedTheme] ? requestedTheme : 0;
  const [draft, setDraft] = useState({
    ...blank,
    ...account.draft,
    theme: selectedTheme,
  });
  const [slug, setSlug] = useState(account.slug || sessionStorage.slug || ''),
    [live, setPublished] = useState(account.published),
    [tab, setTab] = useState(0),
    [message, setMessage] = useState(''),
    [preview, setPreview] = useState(false);
  const patch = (v) => {
    setDraft((old) => ({ ...old, ...v }));
    setMessage('');
  };
  function save(action) {
    setMessage('');
    run(async () => {
      const r = await api('save', { action, draft, slug });
      setPublished(r.published);
      setMessage(
        action === 'publish' ? 'Published' : action === 'hide' ? 'Offline' : 'Draft saved',
      );
    });
  }
  const [connectors, setConnectors] = useState(account.connectors || {});
  const visibility = draft.connectorVisibility || {};
  function toggle(platform, key, checked) {
    patch({
      connectorVisibility: {
        ...visibility,
        [platform]: { ...visibility[platform], [key]: checked },
      },
    });
  }
  const activity = Object.entries(connectors).flatMap(([platform, data]) => {
    const show = visibility[platform];
    if (!show?.activity && !show?.heatmap) return [];
    return [
      {
        platform,
        url: data.url,
        showActivity: show.activity,
        text: show.activity ? data.text : '',
        calendar: show.heatmap ? data.calendar : [],
      },
    ];
  });
  return (
    <div className="editor">
      <div className="toolbar">
        <a href="/dashboard">← Dashboard</a>
        <button onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</button>
        <button disabled={busy} onClick={() => save('draft')}>
          Save draft
        </button>
        <button className="btn" disabled={busy} onClick={() => save('publish')}>
          {live ? 'Publish changes' : 'Publish'} <ArrowUpRight size={16} />
        </button>
      </div>
      <div className="status flex flex-wrap items-center justify-center" role="status">
        {busy ? 'Working…' : error || message}{' '}
        {live && (
          <>
            <a className="underline" target="_blank" href={'/' + slug}>
              Open live page ↗
            </a>
            <CopyLink slug={slug} />
            <button onClick={() => save('hide')}>Unpublish</button>
          </>
        )}
      </div>
      <div className={'desk ' + (preview ? 'full' : '')}>
        {!preview && (
          <aside>
            <label>
              Portfolio address
              <input
                disabled={live}
                value={slug}
                placeholder="yourname"
                onChange={(e) => {
                  setSlug(e.target.value.toLowerCase());
                  setMessage('');
                }}
              />
            </label>
            <SegmentedControl
              options={['Content', 'Design', 'Connect']}
              value={tab}
              onChange={setTab}
              label="Editor panel"
            />
            {tab === 0 ? (
              <ContentPanel
                draft={draft}
                patch={patch}
                run={run}
                setMessage={setMessage}
                resumeProvider={resumeProvider}
              />
            ) : tab === 1 ? (
              <>
                <AppearanceControls
                  appearance={draft.appearance}
                  onChange={(appearance) => patch({ appearance })}
                />
                <ColorSelector
                  value={draft.accent || themes[draft.theme][3]}
                  onValueChange={(accent) => patch({ accent })}
                >
                  <ColorSelectorLabel>Accent color</ColorSelectorLabel>
                  <ColorSelectorList>
                    {[
                      ...new Set([
                        themes[draft.theme][3],
                        '#197760',
                        '#205ecf',
                        '#8141c4',
                        '#bd375c',
                        '#df641c',
                      ]),
                    ].map((color) => (
                      <ColorSelectorItem key={color} value={color} label={color} color={color} />
                    ))}
                  </ColorSelectorList>
                </ColorSelector>
                <label>
                  Custom color
                  <input
                    type="color"
                    value={draft.accent || themes[draft.theme][3]}
                    onChange={(e) => patch({ accent: e.target.value })}
                  />
                </label>
                <Gallery selected={draft.theme} pick={(theme) => patch({ theme, accent: '' })} />
              </>
            ) : (
              <>
                <div className="grid gap-3">
                  <a href="/dashboard" className="underline">
                    Manage connected profiles
                  </a>
                  {Object.entries(connectors).map(([platform, data]) => (
                    <fieldset key={platform} className="rounded-lg border border-[#dce4db] p-3">
                      <legend className="px-1 font-semibold">{platform}</legend>
                      <p className="mb-2 text-sm">
                        <a href={data.url} target="_blank" rel="noreferrer" className="underline">
                          {data.handle}
                        </a>{' '}
                        · Connected
                      </p>
                      <label className="flex items-center gap-3">
                        <input
                          className="!w-auto"
                          type="checkbox"
                          role="switch"
                          checked={!!visibility[platform]?.activity}
                          onChange={(event) => toggle(platform, 'activity', event.target.checked)}
                        />
                        {activityLabels[platform] || 'Show profile and public activity'}
                      </label>
                      {platform === 'GitHub' && (
                        <label className="flex items-center gap-3">
                          <input
                            className="!w-auto"
                            type="checkbox"
                            role="switch"
                            disabled={!data.calendar?.length && !visibility[platform]?.heatmap}
                            checked={!!visibility[platform]?.heatmap}
                            onChange={(event) => toggle(platform, 'heatmap', event.target.checked)}
                          />
                          Show daily contribution heatmap
                        </label>
                      )}
                      {data.warning && <p className="text-xs">{data.warning}</p>}
                      <button
                        className="mt-3 text-sm underline"
                        disabled={busy}
                        onClick={() =>
                          run(async () => {
                            const refreshed = await api('connectors', {
                              platform,
                              value: data.url,
                            });
                            setConnectors((current) => ({ ...current, [platform]: refreshed }));
                            setMessage(refreshed.warning || platform + ' refreshed.');
                          })
                        }
                      >
                        Refresh activity
                      </button>
                    </fieldset>
                  ))}
                </div>
                <ConnectPanel
                  busy={busy}
                  run={run}
                  onConnect={(platform, data) => {
                    setConnectors((current) => ({ ...current, [platform]: data }));
                    if (!visibility[platform]) toggle(platform, 'activity', true);
                    setMessage(
                      data.warning
                        ? platform + ' connected. ' + data.warning
                        : platform + ' connected. Choose what to show, then publish.',
                    );
                  }}
                />
              </>
            )}{' '}
          </aside>
        )}
        <div className="canvas">
          <Portfolio draft={{ ...draft, activity }} />
        </div>
      </div>
    </div>
  );
}
