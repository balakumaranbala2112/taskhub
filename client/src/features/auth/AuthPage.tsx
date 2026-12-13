import { useState, type FormEvent } from 'react';
import { CheckSquare, Eye, EyeOff, Github, Globe, Lock, Mail, Moon, Sun } from 'lucide-react';
import { authService } from './authService';
import type { TeamMember, UserProfile } from '../../types';

interface AuthPageProps {
  initialMode?: 'signin' | 'signup';
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToLanding: () => void;
  onAuthenticated: (user: UserProfile, team: TeamMember[]) => void;
}

export function AuthPage({
  initialMode = 'signin',
  isDark,
  onToggleTheme,
  onBackToLanding,
  onAuthenticated,
}: AuthPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const isSignup = mode === 'signup';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setLoading(true);
    try {
      const res = isSignup
        ? await authService.register({ name, email, password })
        : await authService.login({ email, password });
      onAuthenticated(res.user, res.team);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoWorkspace = async () => {
    setError('');
    setInfoMessage('');
    setLoading(true);
    try {
      const res = await authService.loginDemo();
      onAuthenticated(res.user, res.team);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body antialiased flex flex-col">
      {/* Minimal Auth Header */}
      <header className="w-full px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToLanding}
          className="flex items-center gap-gutter-sm cursor-pointer"
        >
          <span className="w-8 h-8 rounded bg-gradient-to-b from-brand-indigo to-light-primary flex items-center justify-center text-light-on-primary shadow-sm">
            <CheckSquare className="w-4 h-4" strokeWidth={1.75} />
          </span>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            TaskHub
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle light or dark mode"
          className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
        </button>
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-md flex flex-col gap-gutter-lg">
          {/* Mode Switcher */}
          <div
            className="grid grid-cols-2 p-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => {
                setMode('signin');
                setError('');
                setInfoMessage('');
              }}
              className={`py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                !isSignup
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => {
                setMode('signup');
                setError('');
                setInfoMessage('');
              }}
              className={`py-1.5 rounded font-label text-label-md transition-colors cursor-pointer ${
                isSignup
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Create account
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {isSignup ? 'Create your workspace' : 'Welcome back'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {isSignup
                ? 'Start organizing tasks with your team in seconds.'
                : 'Sign in to your TaskHub workspace to continue.'}
            </p>
          </div>

          {/* Workspace Quick Access / Social Auth */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoWorkspace}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-label text-label-lg">Google</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleDemoWorkspace}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <Github className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-label text-label-lg">GitHub</span>
            </button>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              or continue with email
            </span>
            <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
          </div>

          {error && (
            <div className="px-3 py-2 rounded bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="px-3 py-2 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md">
              {infoMessage}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {isSignup && (
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="full-name"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Full name
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
                />
              </div>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Work email
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none flex items-center"
                >
                  <Mail className="w-4 h-4" strokeWidth={1.5} />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-9 pr-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
                />
              </div>
            </label>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password-input"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Password
                </label>
                {!isSignup && (
                  <button
                    type="button"
                    onClick={() =>
                      setInfoMessage(
                        'Create a new account or click Google / GitHub above to open the live demo workspace.'
                      )
                    }
                    className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none flex items-center"
                >
                  <Lock className="w-4 h-4" strokeWidth={1.5} />
                </span>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-9 pr-10 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {loading
                  ? 'Please wait...'
                  : isSignup
                    ? 'Create free account'
                    : 'Sign in to TaskHub'}
              </span>
            </button>
          </form>

          <button
            type="button"
            disabled={loading}
            onClick={handleDemoWorkspace}
            className="w-full text-center font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
          >
            Continue directly to live demo workspace →
          </button>

          <p className="text-center font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Protected by workspace SSO &amp; 256-bit encryption.
          </p>
        </div>
      </main>
    </div>
  );
}
