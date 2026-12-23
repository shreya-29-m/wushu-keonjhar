import { useEffect, useState } from 'react';
import Button from '../common/Button';
import { useToast } from '../../hooks/useToast';
import { confirmPasswordReset, requestPasswordReset, verifyPasswordResetCode } from '../../services/adminService';
import PasswordToggleButton from './PasswordToggleButton';

export default function ForgotPasswordFlow({ inputClass, initialEmail = '', onBackToLogin, onResetSuccess }) {
  const toast = useToast();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expiresAtMs, setExpiresAtMs] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!expiresAtMs) return undefined;
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [expiresAtMs]);

  async function handleRequestCode(e) {
    e?.preventDefault();
    setError('');
    setInfo('');
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your registered administrator email.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await requestPasswordReset({ email: trimmed });
      const msg =
        res?.message ||
        'If an eligible administrator account exists for that email, a 6-digit verification code has been sent.';
      setInfo(msg);
      setCode('');
      setSecondsLeft(10 * 60);
      setExpiresAtMs(Date.now() + 10 * 60 * 1000);
      setStep('code');
      toast.success('Verification code requested.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to request verification code.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyCode(e) {
    e.preventDefault();
    setError('');
    const trimmedCode = code.trim();
    if (!/^\d{6}$/.test(trimmedCode)) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }
    if (expiresAtMs && Date.now() > expiresAtMs) {
      setError('Verification code has expired. Please click Resend Code.');
      return;
    }
    setSubmitting(true);
    try {
      await verifyPasswordResetCode({ email: email.trim(), code: trimmedCode });
      setInfo('Code verified. Choose a new password below.');
      setStep('password');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid or expired verification code.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await confirmPasswordReset({
        email: email.trim(),
        code: code.trim(),
        newPassword,
      });
      const msg = res?.message || 'Password has been reset. You can now sign in with your new password.';
      toast.success(msg);
      onResetSuccess(msg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reset password.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="p-gutter-xl rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-md">
      <div className="space-y-1 text-center">
        <h1 className="font-display text-headline-md text-light-on-surface dark:text-dark-on-surface">
          Reset Admin Password
        </h1>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {step === 'email' && 'Enter your registered administrator email to receive a 6-digit verification code.'}
          {step === 'code' && 'Enter the 6-digit verification code sent to your email.'}
          {step === 'password' && 'Set a new password for your administrator account.'}
        </p>
      </div>

      {error && (
        <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400 text-center">
          {error}
        </p>
      )}
      {info && (
        <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary text-center">
          {info}
        </p>
      )}

      {step === 'email' && (
        <form onSubmit={handleRequestCode} className="space-y-gutter-md">
          <div className="flex flex-col gap-1">
            <label htmlFor="forgot-email" className="font-label text-label-sm">
              Registered Admin Email *
            </label>
            <input
              id="forgot-email"
              type="email"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@keonjharwushu.org"
              className={inputClass}
            />
          </div>
          <Button type="submit" variant="primary" disabled={submitting} className="w-full py-2.5 text-label-lg">
            {submitting ? 'Sending Code...' : 'Send Verification Code'}
          </Button>
        </form>
      )}

      {step === 'code' && (
        <form onSubmit={handleVerifyCode} className="space-y-gutter-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="forgot-code" className="font-label text-label-sm">
                6-Digit Verification Code *
              </label>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {secondsLeft > 0 ? `Expires in ${mm}:${ss}` : 'Code expired'}
              </span>
            </div>
            <input
              id="forgot-code"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              required
              value={code}
              onChange={(e) => {
                if (error) setError('');
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
              }}
              placeholder="Enter 6-digit code"
              className={inputClass}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={submitting || secondsLeft === 0}
            className="w-full py-2.5 text-label-lg"
          >
            {submitting ? 'Verifying...' : 'Verify Code'}
          </Button>
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleRequestCode()}
              className="font-label text-light-primary dark:text-dark-primary hover:underline disabled:opacity-50"
            >
              Resend Code
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setStep('email');
                setCode('');
                setError('');
                setInfo('');
              }}
              className="font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              Change Email
            </button>
          </div>
        </form>
      )}

      {step === 'password' && (
        <form onSubmit={handleResetPassword} className="space-y-gutter-md">
          <div className="flex flex-col gap-1">
            <label htmlFor="forgot-new-pw" className="font-label text-label-sm">
              New Password (8+ chars) *
            </label>
            <div className="relative flex items-center">
              <input
                id="forgot-new-pw"
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`${inputClass} pr-10`}
              />
              <PasswordToggleButton
                visible={showNew}
                onToggle={() => setShowNew((prev) => !prev)}
                label="new password"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="forgot-confirm-pw" className="font-label text-label-sm">
              Confirm New Password *
            </label>
            <div className="relative flex items-center">
              <input
                id="forgot-confirm-pw"
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`${inputClass} pr-10`}
              />
              <PasswordToggleButton
                visible={showConfirm}
                onToggle={() => setShowConfirm((prev) => !prev)}
                label="confirm password"
              />
            </div>
          </div>
          <Button type="submit" variant="primary" disabled={submitting} className="w-full py-2.5 text-label-lg">
            {submitting ? 'Resetting Password...' : 'Reset Password'}
          </Button>
        </form>
      )}

      <div className="text-center pt-1">
        <button
          type="button"
          onClick={onBackToLogin}
          className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
        >
          Back to Admin Sign In
        </button>
      </div>
    </div>
  );
}
