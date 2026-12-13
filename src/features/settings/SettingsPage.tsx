import { useEffect, useState, type FormEvent } from 'react';
import { LogOut } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import type { UserProfile } from '../../types';

interface SettingsPageProps {
  user: UserProfile;
  isDark: boolean;
  onSetTheme: (theme: 'light' | 'dark') => void;
  onUpdateProfile: (input: {
    name?: string;
    email?: string;
    dailyDigest?: boolean;
    theme?: 'light' | 'dark';
  }) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteWorkspace: () => Promise<void>;
}

export function SettingsPage({
  user,
  isDark,
  onSetTheme,
  onUpdateProfile,
  onSignOut,
  onDeleteWorkspace,
}: SettingsPageProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [dailyDigest, setDailyDigest] = useState(user.dailyDigest);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setDailyDigest(user.dailyDigest);
  }, [user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      await onUpdateProfile({ name: name.trim(), email: email.trim() });
      setSavedNotice('Profile changes saved.');
      setTimeout(() => setSavedNotice(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleDigest = async (next: boolean) => {
    setDailyDigest(next);
    try {
      await onUpdateProfile({ dailyDigest: next });
    } catch {
      setDailyDigest(!next);
    }
  };

  const handleThemeChoice = (choice: 'light' | 'dark') => {
    onSetTheme(choice);
    void onUpdateProfile({ theme: choice }).catch(() => {});
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteWorkspace();
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Settings &amp; Profile
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Manage your personal profile, appearance, and notification preferences
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.5} />
          <span className="font-label text-label-lg">Sign out</span>
        </button>
      </div>

      {/* Profile Section */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
      >
        <div className="flex items-center gap-gutter-md">
          <Avatar
            src={user.avatar}
            name={user.name}
            size="lg"
            className="ring-2 ring-light-outline-variant dark:ring-dark-outline-variant"
          />
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {user.name}
            </h2>
            <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {user.role}
            </p>
          </div>
        </div>

        {error && (
          <div className="px-3 py-2 rounded bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md">
            {error}
          </div>
        )}

        {savedNotice && (
          <div className="px-3 py-2 rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md">
            {savedNotice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Full name
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Work email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/20 focus:outline-none"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-gradient-to-b from-brand-indigo-deep to-light-primary dark:from-brand-indigo dark:to-brand-indigo-deep text-light-on-primary shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <span className="font-label text-label-lg">
              {saving ? 'Saving...' : 'Save changes'}
            </span>
          </button>
        </div>
      </form>

      {/* Appearance & Notifications */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          Preferences
        </h2>

        <div className="flex items-center justify-between gap-4 py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Theme polarity
            </p>
            <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Switch between calm light mode and deep slate dark mode
            </p>
          </div>
          <div className="flex items-center gap-gutter-xs shrink-0">
            <button
              type="button"
              onClick={() => handleThemeChoice('light')}
              className={`px-3 py-1.5 rounded border font-label text-label-md transition-colors cursor-pointer ${
                !isDark
                  ? 'border-brand-indigo bg-light-primary-container text-light-on-primary-container'
                  : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => handleThemeChoice('dark')}
              className={`px-3 py-1.5 rounded border font-label text-label-md transition-colors cursor-pointer ${
                isDark
                  ? 'border-brand-indigo bg-dark-primary-container text-dark-on-primary-container'
                  : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <label className="flex items-center justify-between py-2 cursor-pointer gap-4">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Daily digest email
            </p>
            <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Receive a summary of tasks due today at 8:00 AM
            </p>
          </div>
          <input
            type="checkbox"
            checked={dailyDigest}
            onChange={(e) => void handleToggleDigest(e.target.checked)}
            className="w-4 h-4 rounded border-light-outline accent-brand-indigo cursor-pointer shrink-0"
          />
        </label>
      </section>

      {/* Danger Zone */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-danger/40 dark:border-dark-danger/40 p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-light-danger dark:text-dark-danger">
            Delete workspace
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Permanently remove all tasks, projects, and member data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmDeleteOpen(true)}
          className="inline-flex items-center justify-center px-gutter-md py-2 rounded border border-light-danger dark:border-dark-danger text-light-danger dark:text-dark-danger hover:bg-light-danger-container dark:hover:bg-dark-danger-container transition-colors shrink-0 whitespace-nowrap cursor-pointer"
        >
          <span className="font-label text-label-lg">Delete workspace</span>
        </button>
      </section>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            onClick={() => setConfirmDeleteOpen(false)}
            className="fixed inset-0 bg-light-on-surface/40 dark:bg-dark-background/70"
          />
          <div className="relative z-10 w-full max-w-md rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-headline text-headline-md text-light-danger dark:text-dark-danger">
              Delete workspace data?
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              This clears all projects, tasks, and activity entries in your workspace and resets cached dashboards.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-gutter-md py-2 rounded bg-light-danger text-light-on-danger font-label text-label-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
