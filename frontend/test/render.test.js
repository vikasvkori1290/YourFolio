import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
});
after(async () => {
  await vite.close();
});

const { Portfolio } = await vite.ssrLoadModule('/src/components/Portfolio.jsx');
const { Gallery } = await vite.ssrLoadModule('/src/components/Gallery.jsx');
const { sample, themes } = await vite.ssrLoadModule('/src/data/portfolio.js');
const render = (Component, props) => renderToStaticMarkup(createElement(Component, props));

test('gallery includes every registered design', () => {
  const html = render(Gallery, {});
  assert.ok(themes.length >= 12);
  for (const [name] of themes) assert.ok(html.includes(name));
});
themes.forEach(([name], theme) => {
  test(name + ' renders portfolio content', () => {
    const html = render(Portfolio, { draft: { ...sample, theme } });
    assert.ok(html.includes(sample.name));
    for (const section of sample.sections) assert.ok(html.includes(section.title));
  });
});
test('editor opens a saved draft with its preview', async (t) => {
  globalThis.location = { pathname: '/editor', search: '' };
  globalThis.sessionStorage = {};
  t.after(() => {
    delete globalThis.location;
    delete globalThis.sessionStorage;
  });
  const { Editor } = await vite.ssrLoadModule('/src/pages/Editor.jsx');
  const html = render(Editor, { account: { draft: sample, slug: 'alex' } });
  assert.ok(html.includes('Save draft'));
  assert.ok(html.includes(sample.name));
});

test('legacy projects become cards with separate demo and source links', () => {
  const html = render(Portfolio, {
    draft: {
      ...sample,
      sections: [
        {
          title: 'Projects',
          text: 'Map — Plan a route\nStack: React, CSS\nhttps://example.org/demo\nhttps://github.com/example/map\n\nNotes — A writing app',
        },
      ],
    },
  });
  assert.equal(html.match(/class="project-card"/g).length, 2);
  assert.match(html, /href="https:\/\/example.org\/demo"/);
  assert.match(html, /href="https:\/\/github.com\/example\/map"/);
  assert.match(html, /View projects/);
  assert.match(html, /All projects/);
});
test('unsafe project URLs are not rendered', () => {
  const html = render(Portfolio, {
    draft: {
      ...sample,
      sections: [
        {
          title: 'Projects',
          text: '',
          projects: [
            { name: 'Example', demo: 'javascript:alert(1)', image: 'data:text/html,unsafe' },
          ],
        },
      ],
    },
  });
  assert.doesNotMatch(html, /javascript:|data:text\/html/);
});
