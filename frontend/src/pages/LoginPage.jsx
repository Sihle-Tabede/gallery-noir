import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { FormAlert } from '../components/auth/FormAlert';
import { OtpForm } from '../components/auth/OtpForm';
import { PasswordField } from '../components/auth/PasswordField';
import { Seo } from '../components/ui/Seo';
import { safeNextPath } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { authErrorMessage } from '../lib/errors';
import styles from '../components/auth/Auth.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Where to go once signed in, e.g. back to checkout.
  const returnTo = safeNextPath(searchParams.get('next'));
  const nextQuery = returnTo === '/account' ? '' : `?next=${encodeURIComponent(returnTo)}`;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const result = await login(email, password);
      if (result.requires_otp) setChallenge(result);
      else navigate(returnTo);
    } catch (requestError) {
      setError(authErrorMessage(requestError, 'We could not sign you in. Check your details and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    const next = await login(email, password);
    setChallenge(next);
    return next;
  };

  return (
    <>
      <Seo title="Sign in" description="Sign in to your Gallery Noir collector account." noindex />
      <AuthLayout eyebrow="Collector access" title="Welcome back." description="Sign in to your saved works and studio correspondence.">
        {challenge ? (
          <OtpForm challenge={challenge} email={email} onResend={resend} onComplete={() => navigate(returnTo)} onCancel={() => setChallenge(null)} />
        ) : (
          <form onSubmit={handleSubmit} className="form">
            <div className="field">
              <label htmlFor="login-email" className="form-label">Email address</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                className="form-field"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <PasswordField id="login-password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
            <Link to="/forgot-password" className={styles.inlineLink}>Forgot your password?</Link>

            <FormAlert message={error} />

            <button type="submit" className="button button--primary button--lg button--block" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
            <p className={styles.switch}>
              New to Gallery Noir? <Link to={`/register${nextQuery}`}>Create an account</Link>
            </p>
          </form>
        )}
      </AuthLayout>
    </>
  );
}
