import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SEO } from '../../components/ui/seo';
import styles from '../../styles/AuthPage.module.css';

export default function LoginPage() {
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
      await login(email, password);
      navigate('/');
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
            <form onSubmit={handleSubmit} className={styles.authForm}>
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

              <div className={styles.field}>
                <label htmlFor="login-password" className="form-label">Password</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  className="form-field"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              {error && <p className="error-message" role="alert">{error}</p>}

              <button type="submit" className="button button--default button--lg button--full" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>

              <p className={styles.authSwitch}>
                New to Gallery Noir? <Link to="/register">Create an account</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
