import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SEO } from '../../components/ui/seo';
import { PasswordField } from '../../components/ui/password-field';
import { OtpForm } from '../../components/ui/otp-form';
import styles from '../../styles/AuthPage.module.css';

export default function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [challenge, setChallenge] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { register } = useAuth();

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
    if (form.password.length < 8 || new TextEncoder().encode(form.password).length > 72) {
      setError('Use at least 8 characters and no more than 72 UTF-8 bytes.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register(
        form.email,
        form.password,
        `${form.firstName} ${form.lastName}`.trim(),
        form.phone,
      );
      setChallenge(result);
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
            {challenge ? <OtpForm challenge={challenge} email={form.email} onComplete={() => navigate('/account')} onCancel={() => setChallenge(null)}
              onResend={async () => { const next = await register(form.email, form.password, `${form.firstName} ${form.lastName}`.trim(), form.phone); setChallenge(next); return next; }} /> : <form onSubmit={handleSubmit} className={styles.authForm}>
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

              <PasswordField id="register-password" strength value={form.password} userInputs={[form.firstName, form.lastName, form.email]} autoComplete="new-password" minLength={8} maxLength={72} onChange={e => updateField('password', e.target.value)} />
              <PasswordField id="confirm-password" label="Confirm password" value={form.confirmPassword} autoComplete="new-password" onChange={e => updateField('confirmPassword', e.target.value)} />
              {form.confirmPassword && !passwordsMatch && <p className="error-message">Passwords do not match.</p>}

              {error && <p className="error-message" role="alert">{error}</p>}

              <button type="submit" className="button button--default button--lg button--full" disabled={submitting}>
                {submitting ? 'Sending code…' : 'Continue to email verification'}
              </button>

              <p className={styles.authSwitch}>
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </form>}
          </div>
        </div>
      </div>
    </>
  );
}
