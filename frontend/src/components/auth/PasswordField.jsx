import { useState } from 'react';
import { LuEye, LuEyeOff } from 'react-icons/lu';
import zxcvbn from 'zxcvbn';
import styles from './Auth.module.css';

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];

export function PasswordField({ id, label = 'Password', strength = false, value, userInputs = [], ...props }) {
  const [visible, setVisible] = useState(false);
  const result = strength && value ? zxcvbn(value.slice(0, 72), userInputs.filter(Boolean)) : null;

  return (
    <div className="field">
      <label htmlFor={id} className="form-label">{label}</label>
      <div className={styles.passwordWrap}>
        <input
          {...props}
          id={id}
          className="form-field"
          value={value}
          type={visible ? 'text' : 'password'}
          aria-describedby={strength ? `${id}-help` : undefined}
          required
        />
        <button
          type="button"
          className={styles.reveal}
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          aria-controls={id}
        >
          {visible ? <LuEyeOff className="icon" /> : <LuEye className="icon" />}
        </button>
      </div>

      {strength && (
        <div id={`${id}-help`} className={styles.help}>
          {result && (
            <div className={styles.strength} data-score={result.score}>
              <div
                className={styles.track}
                role="meter"
                aria-label="Estimated password strength"
                aria-valuemin={0}
                aria-valuemax={4}
                aria-valuenow={result.score}
                aria-valuetext={STRENGTH_LABELS[result.score]}
              >
                <span />
              </div>
              <span>{STRENGTH_LABELS[result.score]}</span>
            </div>
          )}
          <p className="form-hint">At least 8 characters. A phrase of unrelated words works well (maximum 72 bytes).</p>
          {result?.feedback.warning && <p className="form-hint">{result.feedback.warning}</p>}
        </div>
      )}
    </div>
  );
}
