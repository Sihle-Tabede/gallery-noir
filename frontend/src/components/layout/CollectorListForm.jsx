import { useState } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { submitContact } from '../../api/services';
import { site } from '../../config/site';
import { errorMessage } from '../../lib/errors';
import { BotCheck } from '../ui/BotCheck';
import styles from './SiteFooter.module.css';

/** Sends a request to join the collector list to the studio inbox. */
export function CollectorListForm() {
  const [email, setEmail] = useState('');
  const [active, setActive] = useState(false); // the bot check loads only once someone uses the form
  const [botCheck, setBotCheck] = useState({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      await submitContact({
        name: 'Collector list',
        email,
        topic: 'other',
        message: `Please add ${email} to the ${site.name} collector list.`,
      }, botCheck);
      setEmail('');
      setNotice({ text: 'Thank you. The studio will add you to the list.' });
    } catch (error) {
      setNotice({ error: true, text: errorMessage(error, `That did not work. Please email ${site.email}.`) });
    } finally {
      setBusy(false);
      setBotCheck({});
      setAttempt((current) => current + 1);
    }
  };

  return (
    <form onSubmit={handleSubmit} onFocus={() => setActive(true)} className="form">
      <div className={styles.signup}>
        <label htmlFor="collector-list-email" className="sr-only">Email address</label>
        <input
          id="collector-list-email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" aria-label="Join the collector list" disabled={busy}>
          <LuArrowRight className="icon" aria-hidden="true" />
        </button>
      </div>
      {active && <BotCheck key={attempt} onChange={setBotCheck} />}
      {notice && <p className={notice.error ? 'form-error' : 'form-success'} role={notice.error ? 'alert' : 'status'}>{notice.text}</p>}
    </form>
  );
}
