import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SEO } from '../../components/ui/seo';
import styles from '../../styles/AuthPage.module.css';

const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  return score;
};

const strengthLabels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

  const passwordStrength = getPasswordStrength(form.password);
  const passwordsMatch = form.password === form.confirmPassword;
  const phoneIsValid = /^0\d{9}$/.test(form.phone);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handlePhoneChange = (event) => {
    updateField('phone', event.target.value.replace(/\D/g, '').slice(0, 10));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!phoneIsValid) {
      setError('Enter a valid 10-digit South African mobile number beginning with 0.');
      return;
    }
    if (!passwordsMatch) {
      setError('The passwords do not match.');
      return;
    }
    if (passwordStrength < 2) {
      setError('Use at least eight characters with a mix of letters and numbers.');
      return;
    }

    setSubmitting(true);
    try {
      await register(
        form.email,
        form.password,
        `${form.firstName} ${form.lastName}`.trim(),
        form.phone,
      );
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Create an account" description="Create a Gallery Noir collector account." url="https://gallery-noir.art/register" />
      <div className={styles.authPage}>
        <div className={`container container--narrow ${styles.authLayout}`}>
          <div className={styles.authIntro}>
            <p className="eyebrow">Join Gallery Noir</p>
            <h1>Stay close to the work.</h1>
            <p>Create an account for a more personal collector experience.</p>
          </div>

          <div className={styles.authCard}>
            <form onSubmit={handleSubmit} className={styles.authForm}>
              <div className={styles.nameRow}>
                <div className={styles.field}>
                  <label htmlFor="first-name" className="form-label">First name</label>
                  <input id="first-name" className="form-field" autoComplete="given-name" value={form.firstName} onChange={(event) => updateField('firstName', event.target.value)} required />
                </div>
                <div className={styles.field}>
                  <label htmlFor="last-name" className="form-label">Last name</label>
                  <input id="last-name" className="form-field" autoComplete="family-name" value={form.lastName} onChange={(event) => updateField('lastName', event.target.value)} required />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="register-email" className="form-label">Email address</label>
                <input id="register-email" type="email" className="form-field" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => updateField('email', event.target.value)} required />
              </div>

              <div className={styles.field}>
                <label htmlFor="phone" className="form-label">Mobile number</label>
                <input id="phone" type="tel" inputMode="numeric" className="form-field" autoComplete="tel" placeholder="0821234567" value={form.phone} onChange={handlePhoneChange} required />
                <p className={styles.fieldHint}>South African format · 10 digits</p>
              </div>

              <div className={styles.field}>
                <label htmlFor="register-password" className="form-label">Password</label>
                <input id="register-password" type="password" className="form-field" autoComplete="new-password" minLength="8" placeholder="At least 8 characters" value={form.password} onChange={(event) => updateField('password', event.target.value)} required />
                {form.password && (
                  <div className={styles.passwordStrength} data-score={passwordStrength}>
                    <div className={styles.strengthTrack}><span /></div>
                    <span>{strengthLabels[passwordStrength]}</span>
                  </div>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="confirm-password" className="form-label">Confirm password</label>
                <input id="confirm-password" type="password" className="form-field" autoComplete="new-password" value={form.confirmPassword} onChange={(event) => updateField('confirmPassword', event.target.value)} required />
                {form.confirmPassword && !passwordsMatch && <p className="error-message">Passwords do not match.</p>}
              </div>

              {error && <p className="error-message" role="alert">{error}</p>}

              <button type="submit" className="button button--default button--lg button--full" disabled={submitting}>
                {submitting ? 'Creating account…' : 'Create account'}
              </button>

              <p className={styles.authSwitch}>
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
