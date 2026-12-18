import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../api/services';
import { AuthLayout } from '../components/auth/AuthLayout';
import { FormAlert } from '../components/auth/FormAlert';
import { OtpForm } from '../components/auth/OtpForm';
import { Seo } from '../components/ui/Seo';
import { authErrorMessage } from '../lib/errors';
import styles from '../components/auth/Auth.module.css';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      setChallenge(await forgotPassword(email));
    } catch (requestError) {
      setError(authErrorMessage(requestError, 'Please try again later.'));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    const next = await forgotPassword(email);
    setChallenge(next);
    return next;
  };

  return (
    <>
      <Seo title="Reset your password" noindex />
      <AuthLayout eyebrow="Collector access" title="A fresh start." description="Recover your account with a code sent to your email.">
        {challenge ? (
          <OtpForm challenge={challenge} email={email} onResend={resend} onComplete={() => navigate('/account')} onCancel={() => setChallenge(null)} />
        ) : (
          <form className="form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="recovery-email" className="form-label">Email address</label>
              <input id="recovery-email" className="form-field" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
            <FormAlert message={error} />
            <button className="button button--primary button--lg button--block" disabled={busy}>
              {busy ? 'Please wait…' : 'Send recovery code'}
            </button>
            <p className={styles.switch}>
              Remembered it? <Link to="/login">Back to sign in</Link>
            </p>
          </form>
        )}
      </AuthLayout>
    </>
  );
}
