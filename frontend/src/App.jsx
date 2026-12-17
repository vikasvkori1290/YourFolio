import { useState, useEffect } from 'react';
import { path, navigate } from './navigation.js';
import { api } from './services/api.js';
import { Brand } from './components/Brand.jsx';
import { Portfolio } from './components/Portfolio.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Editor } from './pages/Editor.jsx';
import { Home } from './pages/Home.jsx';
import { AuthDialog } from './components/AuthDialog.jsx';

export function App() {
  const [me, setMe] = useState(),
    [error, setError] = useState(''),
    [modal, setModal] = useState(''),
    [busy, setBusy] = useState(false),
    [slug, setSlug] = useState(sessionStorage.slug || ''),
    [theme, setTheme] = useState(+sessionStorage.theme || 0),
    [site, setSite] = useState();
  const publicPage = path && !['templates', 'dashboard', 'editor', 'login'].includes(path);
  useEffect(() => {
    (publicPage
      ? api('site/' + encodeURIComponent(path)).then(setSite)
      : api('me').then((x) => {
          setMe(x);
          if (!x.account && ['dashboard', 'editor', 'login'].includes(path)) setModal('Sign in');
        })
    ).catch((e) => setError(e.message));
  }, []);
  async function run(fn) {
    setError('');
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (publicPage)
    return site ? (
      <Portfolio draft={site} />
    ) : (
      <div className="center">
        {error || (site === undefined ? 'Loading…' : 'Portfolio unavailable')} <Brand />
      </div>
    );
  if (!me)
    return (
      <div className="center">
        {error ? (
          <div className="grid justify-items-center gap-4 text-center">
            <Brand />
            <p role="alert">YourFolio couldn’t reach its server.</p>
            <button className="btn" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : (
          'Loading…'
        )}
      </div>
    );
  const account = me.account;
  function start(i = theme) {
    sessionStorage.theme = i;
    sessionStorage.slug = slug;
    setTheme(i);
    if (account) navigate('/editor?theme=' + i);
    else setModal('Create account');
  }
  const logout = () =>
    run(async () => {
      await api('logout', {});
      sessionStorage.clear();
      navigate('/');
    });
  if (path === 'editor' && account)
    return (
      <Editor
        account={account}
        run={run}
        busy={busy}
        error={error}
        resumeProvider={me.resumeProvider}
      />
    );
  return (
    <>
      <Navbar account={account} logout={logout} setModal={setModal} start={start} />
      {path === 'dashboard' && account ? (
        <Dashboard account={account} />
      ) : (
        <Home
          slug={slug}
          setSlug={setSlug}
          run={run}
          error={error}
          busy={busy}
          modal={modal}
          start={start}
        />
      )}
      {modal && (
        <AuthDialog
          modal={modal}
          setModal={setModal}
          setError={setError}
          run={run}
          me={me}
          busy={busy}
          error={error}
        />
      )}
    </>
  );
}
