import React, { useState } from 'react';
import { X } from 'lucide-react';
import { WaliLogo } from './WaliLogo';

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
  onCreateAccount: (
    name: string,
    email: string,
    password: string,
    recoveryCode: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onSignIn: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onResetPassword: (
    email: string,
    recoveryCode: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const AuthDialog: React.FC<AuthDialogProps> = ({
  open,
  onClose,
  onCreateAccount,
  onSignIn,
  onResetPassword,
}) => {
  const [mode, setMode] = useState<'signin' | 'register' | 'reset'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      if (mode === 'register') {
        const res = await onCreateAccount(name, email, password, recoveryCode);
        if (res.ok) {
          onClose();
        } else {
          setError(res.error ?? 'Could not create account.');
        }
      } else if (mode === 'signin') {
        const res = await onSignIn(email, password);
        if (res.ok) {
          onClose();
        } else {
          setError(res.error ?? 'Could not sign in.');
        }
      } else {
        const res = await onResetPassword(email, recoveryCode, password);
        if (res.ok) {
          setSuccess('Password updated. You can now sign in.');
          setMode('signin');
          setPassword('');
          setRecoveryCode('');
        } else {
          setError(res.error ?? 'Could not reset password.');
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wai-auth-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-900 shadow-2xl dark:border-neutral-800 dark:bg-[#0b110f] dark:text-neutral-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <WaliLogo size={38} />
            <div>
              <h2 id="wai-auth-title" className="font-display text-lg font-bold">
                {mode === 'signin'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : 'Reset Password'}
              </h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Local device profile (Firebase cloud auth skipped)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1 dark:bg-[#070b0a]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`min-h-[38px] rounded-lg text-sm font-medium transition-colors ${
              mode === 'signin'
                ? 'bg-white text-neutral-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`min-h-[38px] rounded-lg text-sm font-medium transition-colors ${
              mode === 'register'
                ? 'bg-white text-neutral-900 shadow-sm dark:bg-emerald-600 dark:text-white'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm dark:border-neutral-700 dark:bg-[#070b0a] dark:text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm dark:border-neutral-700 dark:bg-[#070b0a] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
              {mode === 'reset' ? 'New password (min. 6 characters)' : 'Password'}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm dark:border-neutral-700 dark:bg-[#070b0a] dark:text-white"
            />
          </div>

          {(mode === 'register' || mode === 'reset') && (
            <div>
              <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300">
                Recovery word {mode === 'register' ? '(used to reset password locally)' : ''}
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value)}
                placeholder="Remember this word"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm dark:border-neutral-700 dark:bg-[#070b0a] dark:text-white"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </p>
          )}
          {success && (
            <p className="rounded-xl border border-emerald-500/40 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="min-h-[46px] w-full rounded-xl bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-60"
          >
            {busy
              ? 'Please wait...'
              : mode === 'signin'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Local Account'
                  : 'Update Password'}
          </button>

          {mode === 'signin' && (
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setError(null);
              }}
              className="w-full text-center text-xs text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Forgot password? Reset with recovery word
            </button>
          )}
        </form>

        <p className="mt-4 border-t border-neutral-200 pt-3 text-[11px] leading-relaxed text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          Google Sign-In requires connecting Firebase Authentication. Because Firebase setup was declined, profiles are currently saved locally inside this browser.
        </p>
      </div>
    </div>
  );
};
