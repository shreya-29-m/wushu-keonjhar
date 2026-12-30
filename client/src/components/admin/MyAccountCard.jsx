import { useState } from 'react';
import useAdminPermissions from '../../hooks/useAdminPermissions';
import { confirmEmailChange, requestEmailChange } from '../../services/adminService';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { getAdminRoleLabel } from './adminPermissions';

const INPUT_CLASS =
  'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-1.5 font-body text-body-sm';

export default function MyAccountCard({ user, onOpenPassword, onUserUpdated, onClose, permissionsCatalog = null }) {
  const toast = useToast();
  const { assignablePermissions } = useAdminPermissions(permissionsCatalog, user);
  const [newEmail, setNewEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState(user?.pendingEmail || '');
  const [previewCode, setPreviewCode] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailStatus, setEmailStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;
  const roleLabel = getAdminRoleLabel(user);
  const perms = Array.isArray(user.permissions) ? user.permissions : [];

  async function handleRequestEmail(e) {
    e.preventDefault();
    setEmailError('');
    setEmailStatus('');
    setSubmitting(true);
    try {
      const res = await requestEmailChange({ currentPassword, newEmail: newEmail.trim() });
      setPendingEmail(res?.pendingEmail || newEmail.trim());
      setPreviewCode(res?.verificationCodePreview || '');
      setCurrentPassword('');
      const msg =
        res?.deliveryMode === 'local-preview'
          ? 'Verification code generated (local preview mode).'
          : 'Verification code sent to your new email address.';
      setEmailStatus(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to request email change.';
      setEmailError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmEmail(e) {
    e.preventDefault();
    setEmailError('');
    setEmailStatus('');
    setSubmitting(true);
    try {
      const res = await confirmEmailChange({ code: code.trim() });
      setPendingEmail('');
      setPreviewCode('');
      setCode('');
      setNewEmail('');
      setEmailStatus('Email address updated successfully.');
      toast.success('Email address updated successfully.');
      if (res?.user && onUserUpdated) {
        onUserUpdated(res.user);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to verify email code.';
      setEmailError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl p-gutter-md rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-3">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">My Account</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Authenticated administrator profile and assigned access scope.
          </p>
        </div>
        {onClose && (
          <Button type="button" variant="surface" onClick={onClose} className="px-3 py-1 text-label-sm">
            Close
          </Button>
        )}
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Full Name
          </dt>
          <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{user.name}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Email Address
          </dt>
          <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{user.email}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Assigned Role
          </dt>
          <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">{roleLabel}</dd>
        </div>
        <div>
          <dt className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Account Status
          </dt>
          <dd className="font-body text-body-md text-light-primary dark:text-dark-primary">
            {user.isActive !== false ? 'Active' : 'Disabled'}
          </dd>
        </div>
      </dl>

      <div className="space-y-1.5">
        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {user.role === 'platform_admin'
            ? assignablePermissions.length > 0
              ? `Effective Permissions: All (${assignablePermissions.length} / ${assignablePermissions.length} + Platform Controls)`
              : 'Effective Permissions: All (+ Platform Controls)'
            : assignablePermissions.length > 0
              ? `Effective Permissions (${perms.length} / ${assignablePermissions.length})`
              : `Effective Permissions (${perms.length})`}
        </p>
        {user.role !== 'platform_admin' && (
          <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto p-2 rounded border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface dark:bg-dark-surface">
            {perms.length === 0 ? (
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No module permissions assigned.
              </span>
            ) : (
              perms.map((p) => (
                <span
                  key={p}
                  className="px-1.5 py-0.5 rounded text-[11px] bg-light-surface-variant/70 dark:bg-dark-surface-variant/50 text-light-on-surface dark:text-dark-on-surface"
                >
                  {p}
                </span>
              ))
            )}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 space-y-3">
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Change Email</h3>
        {emailError && (
          <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
            {emailError}
          </p>
        )}
        {emailStatus && (
          <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
            {emailStatus}
          </p>
        )}

        <form onSubmit={handleRequestEmail} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="email"
            required
            aria-label="New Email Address"
            placeholder="New Email Address"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className={INPUT_CLASS}
          />
          <input
            type="password"
            required
            aria-label="Current Password for Email Change"
            placeholder="Current Password *"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={INPUT_CLASS}
          />
          <div className="sm:col-span-2">
            <Button type="submit" variant="surface" disabled={submitting} className="px-3.5 py-1.5 text-label-sm">
              {submitting ? 'Sending...' : 'Request Email Verification'}
            </Button>
          </div>
        </form>

        {pendingEmail && (
          <form
            onSubmit={handleConfirmEmail}
            className="p-2.5 rounded border border-light-outline-variant/60 space-y-2"
          >
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pending new email: <strong>{pendingEmail}</strong>
              {previewCode ? ` · Local verification code: ${previewCode}` : ''}
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                aria-label="Verification Code"
                placeholder="Enter 6-digit verification code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`${INPUT_CLASS} flex-1`}
              />
              <Button type="submit" variant="primary" disabled={submitting} className="px-3.5 py-1.5 text-label-sm">
                Confirm Email Change
              </Button>
            </div>
          </form>
        )}
      </div>

      {onOpenPassword && (
        <div className="pt-1">
          <Button type="button" variant="primary" onClick={onOpenPassword} className="px-4 py-2 text-label-md">
            Change Password
          </Button>
        </div>
      )}
    </div>
  );
}
