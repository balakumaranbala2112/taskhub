import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, LogOut, Moon, Sun, Trash2 } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import type { UserProfile, WorkspaceInfo } from '../../types';

interface SettingsPageProps {
  user: UserProfile;
  workspace: WorkspaceInfo | null;
  isDark: boolean;
  onSetTheme: (theme: 'light' | 'dark') => void;
  onUpdateProfile: (input: {
    name?: string;
    email?: string;
    role?: string;
    theme?: 'light' | 'dark';
  }) => Promise<void>;
  onChangePassword: (input: { currentPassword: string; newPassword: string }) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteWorkspace: () => Promise<void>;
}

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-indigo focus:ring-2 focus:ring-brand-indigo/15 focus:outline-none';

export function SettingsPage({
  user,
  workspace,
  isDark,
  onSetTheme,
  onUpdateProfile,
  onChangePassword,
  onSignOut,
  onDeleteWorkspace,
}: SettingsPageProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
  }, [user]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    setProfileError('');
    setSavedNotice('');
    try {
      await onUpdateProfile({
        name: name.trim(),
        email: email.trim(),
        role: role.trim() || 'Workspace Owner',
      });
      setSavedNotice('Profile updated.');
      setTimeout(() => setSavedNotice(''), 3500);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordNotice('');

    if (!currentPassword) {
      setPasswordError('Current password is required.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordError('New password must be at least 8 characters and include a letter and number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      await onChangePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordNotice('Password updated. Active sessions have been rotated.');
      setTimeout(() => setPasswordNotice(''), 4000);
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setChangingPassword(false);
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
    <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Settings
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {workspace ? `${workspace.name} · ` : ''}Profile, security, and workspace preferences
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={() => void onSignOut()}
          className="self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.5} />
          <span>Sign out</span>
        </Button>
      </div>

      {/* Profile Section */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5"
      >
        <div className="flex items-center gap-4">
          <Avatar src={user.avatar} name={user.name} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {user.name}
              </h2>
              {user.isDemo && (
                <span className="px-2 py-0.5 rounded-sm bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-caption text-caption">
                  Demo account
                </span>
              )}
            </div>
            <p className="font-caption text-caption text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {user.role} · {user.email}
            </p>
          </div>
        </div>

        {profileError && (
          <div className="px-3 py-2 rounded bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md">
            {profileError}
          </div>
        )}

        {savedNotice && (
          <div className="px-3 py-2 rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md">
            {savedNotice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Full name
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Role
            </span>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Product Engineer"
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Work email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT_CLASS}
            />
          </label>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" loading={saving}>
            Save profile
          </Button>
        </div>
      </form>

      {/* Password Security */}
      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <KeyRound
              className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              strokeWidth={1.5}
            />
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Security &amp; Password
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
          >
            {showPasswords ? (
              <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} />
            ) : (
              <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            )}
            <span>{showPasswords ? 'Hide' : 'Show'}</span>
          </button>
        </div>

        {passwordError && (
          <div className="px-3 py-2 rounded bg-light-danger-container dark:bg-dark-danger-container text-light-on-danger-container dark:text-dark-on-danger-container font-label text-label-md">
            {passwordError}
          </div>
        )}

        {passwordNotice && (
          <div className="px-3 py-2 rounded bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container font-label text-label-md">
            {passwordNotice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Current password
            </span>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              New password
            </span>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Min 8 chars, letter + number"
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Confirm password
            </span>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className={INPUT_CLASS}
            />
          </label>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="secondary" loading={changingPassword}>
            Update password
          </Button>
        </div>
      </form>

      {/* Appearance */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Appearance
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Choose between crisp light mode and low-glare dark mode.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant={!isDark ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleThemeChoice('light')}
          >
            <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Light</span>
          </Button>
          <Button
            type="button"
            variant={isDark ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => handleThemeChoice('dark')}
          >
            <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Dark</span>
          </Button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-danger/35 dark:border-dark-danger/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-light-danger dark:text-dark-danger">
            Reset workspace data
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Permanently delete all projects, tasks, and activity records in this workspace.
          </p>
        </div>
        <Button
          type="button"
          variant="danger"
          onClick={() => setConfirmDeleteOpen(true)}
          className="self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          <span>Reset workspace</span>
        </Button>
      </section>

      <Modal
        open={confirmDeleteOpen}
        onClose={() => !deleting && setConfirmDeleteOpen(false)}
        title="Reset workspace data?"
        description="This permanently deletes every project, task, and activity record in your workspace. Your account remains active."
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={deleting}
            onClick={() => setConfirmDeleteOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={deleting}
            onClick={() => void handleConfirmDelete()}
          >
            Confirm reset
          </Button>
        </div>
      </Modal>
    </main>
  );
}
