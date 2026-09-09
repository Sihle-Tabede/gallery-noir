import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PasswordField } from './password-field';
import styles from '../../styles/AuthPage.module.css';

export function OtpForm({ challenge, email, onResend, onComplete, onCancel }) {
  const { verify } = useAuth();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(() => Math.max(0, Number(challenge.resend_after ?? 60) || 0));
  useEffect(() => { const timer = setInterval(() => setRemaining(n => Math.max(0, n - 1)), 1000); return () => clearInterval(timer); }, []);
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (challenge.purpose === 'reset' && password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try { await verify(challenge.challenge_id, code, challenge.purpose === 'reset' ? password : undefined); onComplete(); }
    catch (err) { setError(err.response?.data?.message || 'We could not verify the code. Please try again.'); }
    finally { setBusy(false); }
  };
  const resend = async () => {
    setBusy(true); setError('');
    try { const next = await onResend(); setCode(''); setRemaining(Math.max(0, Number(next?.resend_after ?? 60) || 0)); }
    catch (err) {
      const wait = Number(err.response?.data?.details?.retry_after ?? err.response?.headers?.['retry-after']);
      if (Number.isFinite(wait) && wait > 0) setRemaining(Math.ceil(wait));
      setError(err.response?.data?.message || 'We could not send another code.');
    }
    finally { setBusy(false); }
  };
  return <form className={styles.authForm} onSubmit={submit}>
    <p className="eyebrow">Email verification</p><h2>Check your inbox.</h2>
    <p>{challenge.purpose === 'reset' ? 'If this email has an account, we sent' : 'We sent'} a six-digit code to <strong>{email}</strong>. It expires in 10 minutes. Check your spam folder too.</p>
    <div className={styles.field}><label htmlFor="otp-code" className="form-label">Verification code</label>
      <input id="otp-code" className={`form-field ${styles.otpInput}`} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}
        value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} required autoFocus /></div>
    {challenge.purpose === 'reset' && <>
      <PasswordField id="reset-password" strength value={password} minLength={8} maxLength={72} autoComplete="new-password" onChange={e => setPassword(e.target.value)} />
      <PasswordField id="reset-confirm" label="Confirm password" value={confirm} autoComplete="new-password" onChange={e => setConfirm(e.target.value)} />
    </>}
    {error && <p role="alert" className="error-message">{error}</p>}
    <button className="button button--default button--lg button--full" disabled={busy}>{busy ? 'Please wait…' : 'Verify and continue'}</button>
    <button type="button" className="button button--outline" disabled={busy || remaining > 0} onClick={resend}>{remaining ? `Send another code in ${remaining}s` : 'Send another code'}</button>
    <button type="button" className="button button--ghost" disabled={busy} onClick={onCancel}>Back to details</button>
  </form>;
}
