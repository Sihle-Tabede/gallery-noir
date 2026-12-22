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

const EMPTY_FORM = { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' };

const validate = (form) => {
  if (!/^0\d{9}$/.test(form.phone)) return 'Enter a valid 10-digit South African mobile number beginning with 0.';
  if (form.password !== form.confirmPassword) return 'The passwords do not match.';
  if (form.password.length < 8 || new TextEncoder().encode(form.password).length > 72) {
    return 'Use at least 8 characters and no more than 72 UTF-8 bytes.';
  }
  return '';
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Where to go once signed in, e.g. back to checkout.
  const returnTo = safeNextPath(searchParams.get('next'));
  const nextQuery = returnTo === '/account' ? '' : `?next=${encodeURIComponent(returnTo)}`;
  const [form, setForm] = useState(EMPTY_FORM);
  const [challenge, setChallenge] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const fullName = `${form.firstName} ${form.lastName}`.trim();
  const passwordsDiffer = form.confirmPassword && form.password !== form.confirmPassword;

  const sendCode = () => register(form.email, form.password, fullName, form.phone);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = validate(form);
    setError(problem);
    if (problem) return;

    setSubmitting(true);
    try {
      setChallenge(await sendCode());
    } catch (requestError) {
      setError(authErrorMessage(requestError, 'We could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    const next = await sendCode();
    setChallenge(next);
    return next;
  };

  return (
    <>
      <Seo title="Create an account" description="Create a Gallery Noir collector account." noindex />
      <AuthLayout eyebrow="Join Gallery Noir" title="Stay close to the work." description="Save works to your wishlist and keep your studio correspondence in one place.">
        {challenge ? (
          <OtpForm challenge={challenge} email={form.email} onResend={resend} onComplete={() => navigate(returnTo)} onCancel={() => setChallenge(null)} />
        ) : (
          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <div className="field">
                <label htmlFor="first-name" className="form-label">First name</label>
                <input id="first-name" className="form-field" autoComplete="given-name" value={form.firstName} onChange={update('firstName')} required />
              </div>
              <div className="field">
                <label htmlFor="last-name" className="form-label">Last name</label>
                <input id="last-name" className="form-field" autoComplete="family-name" value={form.lastName} onChange={update('lastName')} required />
              </div>
            </div>

            <div className="field">
              <label htmlFor="register-email" className="form-label">Email address</label>
              <input id="register-email" type="email" className="form-field" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={update('email')} required />
            </div>

            <div className="field">
              <label htmlFor="register-phone" className="form-label">Mobile number</label>
              <input
                id="register-phone"
                type="tel"
                inputMode="numeric"
                className="form-field"
                autoComplete="tel"
                placeholder="0821234567"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value.replace(/\D/g, '').slice(0, 10) }))}
                required
              />
              <p className="form-hint">South African format · 10 digits</p>
            </div>

            <PasswordField id="register-password" strength value={form.password} userInputs={[form.firstName, form.lastName, form.email]} autoComplete="new-password" minLength={8} maxLength={72} onChange={update('password')} />
            <PasswordField id="confirm-password" label="Confirm password" value={form.confirmPassword} autoComplete="new-password" onChange={update('confirmPassword')} />
            {passwordsDiffer && <p className="form-hint">Passwords do not match yet.</p>}

            <FormAlert message={error} />

            <button type="submit" className="button button--primary button--lg button--block" disabled={submitting}>
              {submitting ? 'Sending code…' : 'Continue to email verification'}
            </button>
            <p className={styles.switch}>
              By continuing you accept how we handle your details: <Link to="/privacy">privacy notice</Link>.
            </p>
            <p className={styles.switch}>
              Already have an account? <Link to={`/login${nextQuery}`}>Sign in</Link>
            </p>
          </form>
        )}
      </AuthLayout>
    </>
  );
}
