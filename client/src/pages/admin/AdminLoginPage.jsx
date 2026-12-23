import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import SiteImage from '../../components/common/SiteImage';
import ForgotPasswordFlow from '../../components/admin/ForgotPasswordFlow';
import PasswordToggleButton from '../../components/admin/PasswordToggleButton';
import { useToast } from '../../hooks/useToast';
import { useBranding } from '../../hooks/useBranding';
import { loginAdmin } from '../../services/adminService';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const branding = useBranding({
    associationFullName: 'Keonjhar District Wushu Association',
    associationLogo: 'home/kdwa-emblem.svg',
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatusMessage('');
    setSubmitting(true);
    try {
      await loginAdmin({ email: email.trim(), password });
      toast.success('Signed in successfully.');
      navigate('/admin', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-md';

  return (
    <section className="py-section bg-light-surface dark:bg-dark-surface min-h-[75vh]">
      <div className="max-w-md mx-auto px-gutter-lg space-y-gutter-md">
        {forgotMode ? (
          <ForgotPasswordFlow
            inputClass={inputClass}
            initialEmail={email}
            onBackToLogin={() => setForgotMode(false)}
            onResetSuccess={(msg) => {
              setForgotMode(false);
              setPassword('');
              setError('');
              setStatusMessage(msg);
            }}
          />
        ) : (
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
            {statusMessage && (
              <p role="status" className="font-body text-body-sm text-light-primary dark:text-dark-primary text-center">
                {statusMessage}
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
              <div className="relative flex items-center">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pr-10`}
                />
                <PasswordToggleButton
                  visible={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  label="password"
                />
              </div>
              <div className="text-right pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStatusMessage('');
                    setForgotMode(true);
                  }}
                  className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" disabled={submitting} className="w-full py-2.5 text-label-lg">
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
