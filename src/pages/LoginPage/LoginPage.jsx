// src/pages/LoginPage/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../../api/services';
import { useAuth } from '../../context/AuthContext'; // ✅ Integrated
import styles from '../../styles/LoginPage/LoginPage.module.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth(); // ✅ AuthContext login function

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Call the API service
      const user = await loginUser(email, password);
      // 2. Update the global auth state via AuthContext
      await login(email, password); // or login(user) if your context supports it
      // 3. Redirect to home
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className="container container--medium" style={{ paddingBlock: '3rem' }}>
        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <span className="eyebrow">Welcome Back</span>
            <h1 className="section-title" style={{ marginTop: '0.25rem' }}>
              Log In
            </h1>
            <p className="section-lead" style={{ marginTop: '0.5rem' }}>
              Access your Gallery-Noir account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="stack stack--lg">
            <div className="stack stack--sm">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                id="email"
                type="email"
                className="form-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="stack stack--sm">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                id="password"
                type="password"
                className="form-field"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && <p className={styles.errorMessage}>{error}</p>}

            <button
              type="submit"
              className="button button--default button--lg button--full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="icon icon--spin">⟳</span> Logging in…
                </>
              ) : (
                'Log In'
              )}
            </button>

            <div className={styles.linksRow}>
              <Link to="/forgot-password" className={styles.forgotLink}>
                Forgot password?
              </Link>
              <p className={styles.signupLink}>
                Don’t have an account? <Link to="/register">Sign up</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;