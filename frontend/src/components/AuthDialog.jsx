import { PasswordField } from './ui/PasswordField.jsx';
import { X } from 'lucide-react';
import { Brand } from './Brand.jsx';
import { api } from '../services/api.js';
import { navigate } from '../navigation.js';

export function AuthDialog({ modal, setModal, setError, run, me, busy, error }) {
  const signup = modal === 'Create account';
  return (
    <div className="overlay">
      <form
        className="card grid gap-4 w-full max-w-sm"
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.target));
          run(async () => {
            await api('auth', { ...data, signup });
            navigate(signup ? '/editor' : '/dashboard');
          });
        }}
      >
        <div className="flex justify-between">
          <Brand />
          <button
            type="button"
            onClick={() => {
              setModal('');
              setError('');
            }}
          >
            <X />
          </button>
        </div>
        <h3 className="text-2xl font-bold">{modal}</h3>
        <button
          type="button"
          className="flex items-center justify-center gap-3 rounded-xl border border-[#cbd7ce] bg-white py-3 font-semibold text-[#26332e] hover:bg-[#f6f9f7]"
          disabled={busy}
          onClick={() => {
            if (me.providers.includes('google')) navigate('/api/oauth/google');
            else setError('Google sign-in is not configured yet. Please use email for now.');
          }}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.11a6.62 6.62 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9Z"
            />
            <path
              fill="#EA4335"
              d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.57 10.57 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36Z"
            />
          </svg>
          Continue with Google
        </button>
        {me.providers.includes('github') && (
          <a className="btn" href="/api/oauth/github">
            Continue with GitHub
          </a>
        )}
        <div className="flex items-center gap-3 text-sm text-[#637369]">
          <span className="h-px flex-1 bg-[#dce4db]" />
          or use email
          <span className="h-px flex-1 bg-[#dce4db]" />
        </div>
        <input required type="email" name="email" placeholder="Email address" />
        <PasswordField signup={signup} />
        <button disabled={busy} className="btn">
          {modal}
        </button>
        <button
          type="button"
          onClick={() => {
            setError('');
            setModal(signup ? 'Sign in' : 'Create account');
          }}
        >
          {signup ? 'Already registered? Sign in' : 'Create a free account'}
        </button>
        {error && <div role="alert">{error}</div>}
      </form>
    </div>
  );
}
