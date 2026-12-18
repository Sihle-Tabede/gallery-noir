import { useState } from 'react';

/** A button for consequential actions: it asks once more, in place, before acting. */
export function ConfirmButton({ children, label, confirmLabel, onConfirm, disabled }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button type="button" className="button button--ghost button--sm" aria-label={label} disabled={disabled} onClick={() => setAsking(true)}>
        {children}
      </button>
    );
  }
  return (
    <span className="chip-group" role="group" aria-label="Please confirm">
      <button
        type="button"
        className="button button--outline button--sm"
        disabled={disabled}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="button button--ghost button--sm" onClick={() => setAsking(false)}>Cancel</button>
    </span>
  );
}
