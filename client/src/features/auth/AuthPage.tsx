import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckSquare, Eye, EyeOff, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { TeamMember, UserProfile, WorkspaceInfo } from '../../types';
import { authService } from './authService';

interface AuthPageProps {
  initialMode?: 'signin' | 'signup';
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToLanding: () => void;
  onAuthenticated: (user: UserProfile, team: TeamMember[], workspace: WorkspaceInfo) => void;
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

  const isSignup = mode === 'signup';

  const validateClient = (): string | null => {
    if (isSignup && name.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid work email address.';
    }
    if (isSignup) {
      if (password.length < 8) {
        return 'Password must be at least 8 characters.';
      }
      if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
        return 'Password must include at least one letter and one number.';
      }
    } else if (!password) {
      return 'Password is required.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const validationError = validateClient();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = isSignup
        ? await authService.register({ name: name.trim(), email: email.trim(), password })
        : await authService.login({ email: email.trim(), password });
      onAuthenticated(res.user, res.team, res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoWorkspace = async () => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const res = await authService.loginDemo();
      onAuthenticated(res.user, res.team, res.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body antialiased flex flex-col">
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
          <span className="w-6 h-6 rounded-sm bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary">
            <CheckSquare className="w-3.5 h-3.5" strokeWidth={2} />
          </span>
          <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            TaskHub
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle light or dark mode"
          className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4" strokeWidth={1.6} /> : <Moon className="w-4 h-4" strokeWidth={1.6} />}
        </button>
      </header>

      {/* Auth Panel */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
          {/* Mode Tabs */}
          <div
            className="grid grid-cols-2 p-0.5 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`py-1.5 rounded-sm font-label text-label-md transition-colors cursor-pointer ${
                !isSignup
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-xs'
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
              }}
              className={`py-1.5 rounded-sm font-label text-label-md transition-colors cursor-pointer ${
                isSignup
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-xs'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Create account
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {isSignup ? 'Create your account' : 'Sign in to TaskHub'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {isSignup
                ? 'Starts with an empty personal workspace.'
                : 'Enter your email and password to continue.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-sm border border-light-danger/30 dark:border-dark-danger/30 bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            {isSignup && (
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="auth-full-name"
                  className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Full name
                </label>
                <div className="relative flex items-center">
                  <User
                    className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    id="auth-full-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Lee"
                    className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-9 pr-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label
                htmlFor="auth-email"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Work email
              </label>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-9 pr-3 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="auth-password"
                className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? 'Min 8 chars, letter + number' : 'Enter your password'}
                  className="w-full h-9 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low pl-9 pr-9 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
              {isSignup && (
                <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  At least 8 characters with one letter and one number.
                </p>
              )}
            </div>

            <Button type="submit" variant="primary" loading={loading} className="w-full mt-1">
              {loading
                ? 'Please wait...'
                : isSignup
                  ? 'Create account'
                  : 'Sign in'}
            </Button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
            <span className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              or
            </span>
            <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Button
              variant="secondary"
              loading={loading}
              onClick={handleDemoWorkspace}
              className="w-full"
            >
              Open live demo workspace
            </Button>
            <p className="text-center font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loads sample projects and tasks in an isolated sandbox.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
