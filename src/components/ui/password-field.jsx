import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import zxcvbn from 'zxcvbn';
import styles from '../../styles/AuthPage.module.css';

export function PasswordField({ id, label = 'Password', strength = false, value, userInputs = [], ...props }) {
  const [visible, setVisible] = useState(false);
  const result = strength && value ? zxcvbn(value.slice(0, 72), userInputs.filter(Boolean)) : null;
  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
  return <div className={styles.field}>
    <label htmlFor={id} className="form-label">{label}</label>
    <div className={styles.passwordWrap}>
      <input {...props} id={id} className="form-field" value={value} type={visible ? 'text' : 'password'}
        aria-describedby={strength ? `${id}-help` : undefined} required />
      <button type="button" className={styles.eyeButton} onClick={() => setVisible(!visible)}
        aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-pressed={visible} aria-controls={id}>
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
    {strength && <div id={`${id}-help`}>
      {result && <div className={styles.passwordStrength} data-score={result.score}>
        <div className={styles.strengthTrack} role="meter" aria-label="Estimated password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={result.score} aria-valuetext={labels[result.score]}><span /></div>
        <span>{labels[result.score]}</span>
      </div>}
      <p className={styles.fieldHint}>Use at least 8 characters. A unique phrase of unrelated words works well. Maximum 72 UTF-8 bytes.</p>
      {result?.feedback.warning && <p className={styles.fieldHint}>{result.feedback.warning}</p>}
    </div>}
  </div>;
}
