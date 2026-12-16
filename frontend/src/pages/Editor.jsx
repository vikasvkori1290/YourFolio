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

export function Editor({ account, run, busy, error }) {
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
              <ContentPanel draft={draft} patch={patch} run={run} setMessage={setMessage} />
            ) : tab === 1 ? (
              <>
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
              <ConnectPanel
                busy={busy}
                run={run}
                patch={patch}
                sections={draft.sections}
                setTab={setTab}
                setMessage={setMessage}
              />
            )}{' '}
          </aside>
        )}
        <div className="canvas">
          <Portfolio draft={draft} />
        </div>
      </div>
    </div>
  );
}
