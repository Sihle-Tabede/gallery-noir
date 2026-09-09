import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SEO } from '../../components/ui/seo';
import { PasswordField } from '../../components/ui/password-field';
import { OtpForm } from '../../components/ui/otp-form';
import styles from '../../styles/AuthPage.module.css';

export default function LoginPage() {
  const [challenge, setChallenge] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      setChallenge(await login(email, password));

    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not sign you in. Check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Sign in" description="Sign in to your Gallery Noir collector account." url="https://gallery-noir.art/login" />
      <div className={styles.authPage}>
        <div className={`container container--narrow ${styles.authLayout}`}>
          <div className={styles.authIntro}>
            <p className="eyebrow">Collector access</p>
            <h1>Welcome back.</h1>
            <p>Sign in to continue your relationship with the Gallery Noir studio.</p>
          </div>

          <div className={styles.authCard}>
            {challenge ? <OtpForm challenge={challenge} email={email} onComplete={() => navigate('/account')} onCancel={() => setChallenge(null)} onResend={async () => { const next = await login(email, password); setChallenge(next); return next; }} /> : <form onSubmit={handleSubmit} className={styles.authForm}>
              <div className={styles.field}>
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

              <PasswordField id="login-password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
              <Link to="/forgot-password">Forgot your password?</Link>

              {error && <p className="error-message" role="alert">{error}</p>}

              <button type="submit" className="button button--default button--lg button--full" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>

              <p className={styles.authSwitch}>
                New to Gallery Noir? <Link to="/register">Create an account</Link>
              </p>
            </form>}
          </div>
        </div>
      </div>
    </>
  );
}
