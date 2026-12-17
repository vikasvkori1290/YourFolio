import { themes } from '../data/portfolio.js';
import { BouncyAccordion } from '../components/ui/BouncyAccordion.jsx';
import { ExpandingArrowButton } from '../components/ui/ExpandingArrowButton.jsx';
import { path } from '../navigation.js';
import { api } from '../services/api.js';
import { ArrowRight, Check, Globe, Palette } from 'lucide-react';
import { Portfolio } from '../components/Portfolio.jsx';
import { IntegrationMap } from '../components/IntegrationMap.jsx';
import { sample } from '../data/portfolio.js';
import { Gallery } from '../components/Gallery.jsx';
import { Brand } from '../components/Brand.jsx';

export function Home({ slug, setSlug, start, run, error, busy, modal }) {
  const preview = new URLSearchParams(location.search).get('preview');
  if (path === 'templates' && preview !== null && themes[Number(preview)]) {
    const theme = Number(preview);
    return (
      <>
        <div className="template-actions">
          <a href="/templates">← All templates</a>
          <strong>{themes[theme][0]} preview</strong>
          <button className="btn" onClick={() => start(theme)}>
            Use template
          </button>
        </div>
        <Portfolio draft={{ ...sample, theme }} />
      </>
    );
  }
  return (
    <>
      {path !== 'templates' && (
        <>
          {' '}
          <div className="wrap opening">
            <IntegrationMap>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(async () => {
                    if (slug && !(await api('name/' + encodeURIComponent(slug))).available)
                      throw Error(
                        'Address taken or invalid. Use 3–30 lowercase letters, digits or hyphens.',
                      );
                    start();
                  });
                }}
              >
                <label>
                  {location.host}/
                  <input
                    aria-label="Portfolio address"
                    placeholder="yourname"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                  />
                </label>
                <ExpandingArrowButton type="submit" disabled={busy}>
                  {busy ? 'Checking…' : 'Claim your link'}
                </ExpandingArrowButton>
              </form>
              {error && !modal && <p role="alert">{error}</p>}
            </IntegrationMap>
          </div>
          <section className="wrap hero">
            <div>
              <div className="badge">
                <span /> Free forever · No credit card
              </div>
              <h2>
                Turn your resume
                <br />
                into a <em>live portfolio.</em>
              </h2>
              <p>
                Bring your projects, skills, and experience together in one beautiful website. Ready
                to share in minutes.
              </p>
              <div className="hint mt-5">
                <Check /> No coding needed <Check /> 12 free templates
              </div>
            </div>
            <div className="scene">
              <div className="dots" />
              <div className="browser">
                <div className="bar">
                  <i />
                  <i />
                  <i />
                  <span>
                    <Globe size={11} /> alex.yourfolio
                  </span>
                </div>
                <Portfolio draft={sample} mini />
              </div>
              <div className="float published">
                <Check size={20} /> Published
              </div>
              <div className="float colors">
                <Palette size={18} />
                {['#205843', '#eab555', '#ef977a', '#ad9cdd'].map((x) => (
                  <i key={x} style={{ background: x }} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
      <section className="band">
        <div className="wrap py-14">
          <div className="flex justify-between items-end mb-8 gap-3">
            <div>
              <div className="kicker">Templates</div>
              <h2>Find your style.</h2>
            </div>
            {path !== 'templates' && (
              <a className="flex gap-2 items-center font-bold" href="/templates">
                All 12 templates <ArrowRight size={17} />
              </a>
            )}
          </div>
          <Gallery pick={start} />
        </div>
      </section>
      <section id="how" className="wrap py-16">
        <h2>How it works</h2>
        <div className="grid md:grid-cols-3 gap-5 my-8">
          {[
            'Upload a PDF or add your details by hand.',
            'Pick a design and edit your live preview.',
            'Publish your link and share it anywhere.',
          ].map((x, i) => (
            <div key={i} className="card">
              <strong>0{i + 1}</strong>
              <p className="mt-4">{x}</p>
            </div>
          ))}
        </div>
        {path === 'templates' && <IntegrationMap />}
        <div id="faq" className="py-10">
          <h2 className="mb-6">FAQ</h2>
          <BouncyAccordion
            items={[
              ['Is it free?', 'Yes. All templates, editing and publishing are free.'],
              [
                'What can I import?',
                'Use a text-based PDF up to 10 MB. Import public work from supported services or add profile links. Review everything before publishing.',
              ],
              [
                'Can I update my site?',
                'Yes. Save changes privately, publish an update or take your site offline anytime.',
              ],
            ].map(([title, description], i) => ({ id: String(i), title, description }))}
          />
        </div>
        <Brand />
      </section>
    </>
  );
}
