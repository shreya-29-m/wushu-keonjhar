import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import SubpageBreadcrumb from '../../components/layout/SubpageBreadcrumb';
import { loginAdmin } from '../../services/adminService';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  return (
    <div>
      <SubpageBreadcrumb pageName="Admin Login" icon="lock" />
      <section className="py-section bg-light-surface dark:bg-dark-surface">
        <div className="max-w-md mx-auto px-gutter-lg">
          <form
            onSubmit={handleSubmit}
            className="p-gutter-xl rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low space-y-gutter-md"
          >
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
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-md"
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
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3 py-2 font-body text-body-md"
              />
            </div>

            <Button type="submit" variant="primary" disabled={submitting} className="w-full py-2.5 text-label-lg">
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
