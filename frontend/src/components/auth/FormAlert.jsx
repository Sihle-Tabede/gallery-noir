import { Link } from 'react-router-dom';
import { ACCOUNTS_OPENING_SOON } from '../../lib/errors';

/** Form message for the auth flows: a calm notice while accounts are opening, otherwise an error. */
export function FormAlert({ message }) {
  if (!message) return null;
  if (message === ACCOUNTS_OPENING_SOON) {
    return (
      <p className="form-notice" role="status">
        Collector accounts are opening soon. <Link to="/contact">Contact the studio</Link> to collect
        a work in the meantime.
      </p>
    );
  }
  return <p className="form-error" role="alert">{message}</p>;
}
