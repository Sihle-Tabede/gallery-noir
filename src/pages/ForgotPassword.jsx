import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../api/services';
import { OtpForm } from '../components/ui/otp-form';
import styles from '../styles/AuthPage.module.css';
export default function ForgotPassword() {
  const [email, setEmail] = useState(''); const [challenge, setChallenge] = useState(null);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const navigate = useNavigate();
  const send = async (e) => { e.preventDefault(); setBusy(true); setError('');
    try { setChallenge(await forgotPassword(email)); } catch (err) { setError(err.response?.data?.message || 'Please try again later.'); } finally { setBusy(false); }
  };
  return <div className={styles.authPage}><div className={`container container--narrow ${styles.authLayout}`}>
    <div className={styles.authIntro}><p className="eyebrow">Collector access</p><h1>A fresh start.</h1><p>Recover your account with a code sent to your email.</p></div>
    <div className={styles.authCard}>{challenge ? <OtpForm challenge={challenge} email={email} onResend={async () => { const next = await forgotPassword(email); setChallenge(next); return next; }} onCancel={() => setChallenge(null)} onComplete={() => navigate('/account')} /> :
      <form className={styles.authForm} onSubmit={send}><label htmlFor="recovery-email">Email address</label><input className="form-field" id="recovery-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required />
        {error && <p className="error-message" role="alert">{error}</p>}<button className="button button--default button--lg" disabled={busy}>{busy ? 'Please wait…' : 'Send recovery code'}</button><Link to="/login">Back to sign in</Link>
      </form>}</div></div></div>;
}
