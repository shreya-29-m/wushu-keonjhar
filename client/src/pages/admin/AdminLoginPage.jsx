import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import SiteImage from '../../components/common/SiteImage';
import { useBranding } from '../../hooks/useBranding';
import { loginAdmin, recoverPlatformAdminPassword } from '../../services/adminService';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showRecovery, setShowRecovery] = useState(false);
  const [recEmail, setRecEmail] = useState('');
  const [recKey, setRecKey] = useState('');
  const [recPassword, setRecPassword] = useState('');
  const [recStatus, setRecStatus] = useState('');
  const [recError, setRecError] = useState('');
  const [recSubmitting, setRecSubmitting] = useState(false);

  const branding = useBranding({
    associationFullName: 'Keonjhar District Wushu Association',
    associationLogo: 'home/kdwa-emblem.svg',
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await loginAdmin({ email: email.trim(), password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRecovery(e) {
    e.preventDefault();
    setRecError('');
    setRecStatus('');
    if (recPassword.length < 8) {
      setRecError('New password must be at least 8 characters.');
      return;
    }
    setRecSubmitting(true);
    try {
      const res = await recoverPlatformAdminPassword({
        email: recEmail.trim(),
        recoveryKey: recKey.trim(),
        newPassword: recPassword,
      });
      setRecStatus(res?.message || 'Platform Admin password has been reset.');
      setRecKey('');
      setRecPassword('');
    } catch (err) {
      setRecError(err instanceof Error ? err.message : 'Unable to complete Platform Admin recovery.');
    } finally {
      setRecSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-md';

  return (
    <section className="py-section bg-light-surface dark:bg-dark-surface min-h-[75vh]">
      <div className="max-w-md mx-auto px-gutter-lg space-y-gutter-md">
        <form
          onSubmit={handleSubmit}
          className="p-gutter-xl rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-md"
        >
          {branding.associationLogo && (
            <div className="flex justify-center">
              <SiteImage
                src={branding.associationLogo}
                alt={`${branding.associationFullName} logo`}
                width={56}
                height={56}
                priority
                className="h-14 w-14 rounded-full object-contain"
              />
            </div>
          )}
          <h1 className="font-display text-headline-md text-light-on-surface dark:text-dark-on-surface text-center">
            KDWA Admin Sign In
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
            Sign in with your district or platform administrator credentials.
          </p>

          {error && (
            <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400 text-center">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-login-email"
              className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
            >
              Email Address *
            </label>
            <input
              id="admin-login-email"
              type="email"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@keonjharwushu.org"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-login-password"
              className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
            >
              Password *
            </label>
            <input
              id="admin-login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <Button type="submit" variant="primary" disabled={submitting} className="w-full py-2.5 text-label-lg">
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setShowRecovery((prev) => !prev)}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              {showRecovery ? 'Hide password recovery' : 'Forgot password?'}
            </button>
          </div>
        </form>

        {showRecovery && (
          <form
            onSubmit={handleRecovery}
            className="p-gutter-lg rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-sm"
          >
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Password Recovery
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              District Admins should request a reset from the Platform Admin in the Users tab. Platform Admin can
              recover access below using the server recovery key.
            </p>

            {recError && (
              <p role="alert" className="font-body text-body-sm text-red-600 dark:text-red-400">
                {recError}
              </p>
            )}
            {recStatus && (
              <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary">
                {recStatus}
              </p>
            )}

            <input
              type="email"
              required
              maxLength={120}
              value={recEmail}
              onChange={(e) => setRecEmail(e.target.value)}
              placeholder="Platform Admin Email *"
              aria-label="Platform Admin Email"
              className={inputClass}
            />
            <input
              type="password"
              required
              value={recKey}
              onChange={(e) => setRecKey(e.target.value)}
              placeholder="Server Recovery Key *"
              aria-label="Server Recovery Key"
              className={inputClass}
            />
            <input
              type="password"
              required
              minLength={8}
              value={recPassword}
              onChange={(e) => setRecPassword(e.target.value)}
              placeholder="New Password (8+ chars) *"
              aria-label="New Password"
              className={inputClass}
            />
            <Button type="submit" variant="surface" disabled={recSubmitting} className="w-full py-2 text-label-md">
              {recSubmitting ? 'Resetting...' : 'Reset Platform Admin Password'}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
