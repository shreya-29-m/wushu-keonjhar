import { useState } from 'react';
import { changeAdminPassword } from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import PasswordToggleButton from './PasswordToggleButton';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-sm';

export default function ChangePasswordCard({ onClose, onSuccess, mandatory = false }) {
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword === currentPassword) {
      const msg = 'New password must be different from your current password.';
      setError(msg);
      toast.error(msg);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await changeAdminPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus('Password updated successfully.');
      toast.success('Password updated successfully.');
      if (onSuccess) await onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update password.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {mandatory ? 'Set New Password Required' : 'Change Account Password'}
        </h2>
        {onClose && !mandatory && (
          <Button type="button" variant="surface" onClick={onClose} className="px-2 py-1 text-label-sm">
            Close
          </Button>
        )}
      </div>

      {mandatory && (
        <p className="font-body text-body-sm text-amber-600 dark:text-amber-300">
          Your account was provisioned with a temporary password. You must set a new personal password before accessing
          the Admin Console.
        </p>
      )}

      {error && (
        <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {status && (
        <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
          {status}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-current-pw" className="font-label text-label-sm">
          Current Password *
        </label>
        <div className="relative flex items-center">
          <input
            id="admin-current-pw"
            type={showCurrent ? 'text' : 'password'}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={`${INPUT_CLASS} pr-10`}
          />
          <PasswordToggleButton
            visible={showCurrent}
            onToggle={() => setShowCurrent((prev) => !prev)}
            label="current password"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-new-pw" className="font-label text-label-sm">
          New Password (8+ chars) *
        </label>
        <div className="relative flex items-center">
          <input
            id="admin-new-pw"
            type={showNew ? 'text' : 'password'}
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={`${INPUT_CLASS} pr-10`}
          />
          <PasswordToggleButton visible={showNew} onToggle={() => setShowNew((prev) => !prev)} label="new password" />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-confirm-pw" className="font-label text-label-sm">
          Confirm New Password *
        </label>
        <div className="relative flex items-center">
          <input
            id="admin-confirm-pw"
            type={showConfirm ? 'text' : 'password'}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`${INPUT_CLASS} pr-10`}
          />
          <PasswordToggleButton
            visible={showConfirm}
            onToggle={() => setShowConfirm((prev) => !prev)}
            label="confirm password"
          />
        </div>
      </div>

      <Button type="submit" variant="primary" disabled={submitting} className="px-4 py-2 text-label-md">
        {submitting ? 'Updating...' : 'Update Password'}
      </Button>
    </form>
  );
}
