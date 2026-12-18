import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authErrorMessage } from '../../lib/errors';
import { FormAlert } from './FormAlert';
import { PasswordField } from './PasswordField';
import styles from './Auth.module.css';

const secondsFrom = (value) => Math.max(0, Number(value ?? 60) || 0);

/** Six-digit email code step shared by sign-in, sign-up, recovery and email change. */
export function OtpForm({ challenge, email, onResend, onComplete, onCancel }) {
  const { verify } = useAuth();
  const isReset = challenge.purpose === 'reset';
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [remaining, setRemaining] = useState(() => secondsFrom(challenge.resend_after));

  useEffect(() => {
    const timer = setInterval(() => setRemaining((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (isReset && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await verify(challenge.challenge_id, code, isReset ? password : undefined);
      onComplete();
    } catch (requestError) {
      setError(authErrorMessage(requestError, 'We could not verify the code. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError('');
    try {
      const next = await onResend();
      setCode('');
      setRemaining(secondsFrom(next?.resend_after));
    } catch (requestError) {
      const wait = Number(requestError.response?.data?.details?.retry_after ?? requestError.response?.headers?.['retry-after']);
      if (Number.isFinite(wait) && wait > 0) setRemaining(Math.ceil(wait));
      setError(authErrorMessage(requestError, 'We could not send another code.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className={styles.cardHead}>
        <p className="eyebrow">Email verification</p>
        <h2 className="h3">Check your inbox.</h2>
        <p className="meta">
          {isReset ? 'If this email has an account, we sent' : 'We sent'} a six-digit code to{' '}
          <strong className={styles.email}>{email}</strong>. It expires in 10 minutes — check your spam folder too.
        </p>
      </div>

      <div className="field">
        <label htmlFor="otp-code" className="form-label">Verification code</label>
        <input
          id="otp-code"
          className={`form-field ${styles.otp}`}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
          required
          autoFocus
        />
      </div>

      {isReset && (
        <>
          <PasswordField id="reset-password" strength value={password} minLength={8} maxLength={72} autoComplete="new-password" onChange={(event) => setPassword(event.target.value)} />
          <PasswordField id="reset-confirm" label="Confirm password" value={confirm} autoComplete="new-password" onChange={(event) => setConfirm(event.target.value)} />
        </>
      )}

      <FormAlert message={error} />

      <button className="button button--primary button--lg button--block" disabled={busy}>
        {busy ? 'Please wait…' : 'Verify and continue'}
      </button>
      <div className={styles.secondaryActions}>
        <button type="button" className="button button--outline button--sm" disabled={busy || remaining > 0} onClick={resend}>
          {remaining ? `Send another code in ${remaining}s` : 'Send another code'}
        </button>
        <button type="button" className="button button--ghost button--sm" disabled={busy} onClick={onCancel}>
          Back to details
        </button>
      </div>
    </form>
  );
}
