/* Admin sign-in, forgot-password and set-new-password screens. */
import { useState } from 'react';
import { TbLock, TbUser, TbArrowLeft, TbMailCheck, TbEye, TbEyeOff } from 'react-icons/tb';
import infinity from '../assets/brand/infinity.png';
import { signInWithLogin, sendReset, updatePassword } from '../services/auth';

function Shell({ title, sub, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-4 py-10 font-body">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src={infinity} alt="" className="h-9" />
          <p className="mt-3 font-brand text-lg font-extrabold tracking-wide text-white">GUARDIAN ENTERPRISES</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-silver">Admin</p>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-xl">
          <h1 className="font-heading text-xl font-extrabold text-navy">{title}</h1>
          {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  return (
    <label className="relative block">
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />}
      <input
        {...props}
        type={isPw && show ? 'text' : type}
        className={`w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 ${isPw ? 'pr-10' : 'pr-3'}`}
      />
      {isPw && (
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
        >
          {show ? <TbEyeOff /> : <TbEye />}
        </button>
      )}
    </label>
  );
}

const primaryBtn = 'w-full rounded-lg bg-brand-500 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:bg-slate-300';

export function LoginScreen() {
  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithLogin(login, password);
      } else {
        await sendReset(login);
        setSent(true);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'forgot' && sent) {
    return (
      <Shell title="Check your email">
        <div className="flex flex-col items-center gap-3 text-center">
          <TbMailCheck className="text-4xl text-emerald-500" />
          <p className="text-sm text-slate-600">If an account exists for <b>{login}</b>, a password-reset link has been sent to its email. Open the link to set a new password.</p>
          <button type="button" onClick={() => { setMode('login'); setSent(false); }} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
            <TbArrowLeft /> Back to sign in
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell
      title={mode === 'login' ? 'Sign in' : 'Reset password'}
      sub={mode === 'login' ? 'Enter your username (or email) and password.' : 'Enter your username or email — we will send a reset link.'}
    >
      <form onSubmit={submit} className="space-y-3">
        <Field icon={TbUser} value={login} onChange={(e) => setLogin(e.target.value)} placeholder="Username or email" autoComplete="username" autoFocus />
        {mode === 'login' && (
          <Field icon={TbLock} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete="current-password" />
        )}
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button type="submit" disabled={busy || !login || (mode === 'login' && !password)} className={primaryBtn}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Send reset link'}
        </button>
      </form>
      <div className="mt-4 text-center">
        {mode === 'login' ? (
          <button type="button" onClick={() => { setMode('forgot'); setError(''); }} className="text-sm font-medium text-slate-500 hover:text-brand-600">Forgot password?</button>
        ) : (
          <button type="button" onClick={() => { setMode('login'); setError(''); }} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600"><TbArrowLeft /> Back to sign in</button>
        )}
      </div>
    </Shell>
  );
}

export function ResetScreen({ onDone }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) return setError('Use at least 8 characters.');
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    try {
      await updatePassword(password);
      setDone(true);
    } catch (err) {
      setError(err.message || 'Could not update the password.');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Shell title="Password updated">
        <div className="flex flex-col items-center gap-3 text-center">
          <TbMailCheck className="text-4xl text-emerald-500" />
          <p className="text-sm text-slate-600">Your new password is set. You can continue to the admin panel.</p>
          <button type="button" onClick={onDone} className={primaryBtn}>Continue</button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell title="Set a new password" sub="Choose a new password for your admin account.">
      <form onSubmit={submit} className="space-y-3">
        <Field icon={TbLock} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" autoComplete="new-password" autoFocus />
        <Field icon={TbLock} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm new password" autoComplete="new-password" />
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button type="submit" disabled={busy || !password || !confirm} className={primaryBtn}>{busy ? 'Saving…' : 'Update password'}</button>
      </form>
    </Shell>
  );
}
