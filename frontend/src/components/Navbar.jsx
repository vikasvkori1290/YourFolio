import { useState } from 'react';
import { Brand } from './Brand.jsx';
import { Menu, ArrowUpRight } from 'lucide-react';

export function Navbar({ account, logout, setModal, start }) {
  const [menu, setMenuOpen] = useState(false);
  return (
    <nav className="wrap flex items-center justify-between">
      <Brand />
      <button className="md:hidden" onClick={() => setMenuOpen(!menu)}>
        <Menu />
      </button>
      <div className={'links ' + (menu ? 'open' : '')}>
        <a href="/#how">How it works</a>
        <a href="/templates">Templates</a>
        <a href="/#integrations">Integrations</a>
        <a href="/#faq">FAQ</a>
      </div>
      <div className="flex gap-5 items-center">
        {account ? (
          <>
            <button onClick={logout}>Sign out</button>
            <a href="/dashboard" className="btn">
              Dashboard
            </a>
          </>
        ) : (
          <>
            <button className="hidden sm:block" onClick={() => setModal('Sign in')}>
              Sign in
            </button>
            <button className="btn" onClick={() => start()}>
              Get started <ArrowUpRight size={17} />
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
