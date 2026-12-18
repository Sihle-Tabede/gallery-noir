import { useState } from 'react';
import { LuReply, LuTrash2 } from 'react-icons/lu';
import { toast } from 'sonner';
import { deleteMessage, getInbox, setMessageStatus } from '../../api/admin';
import { useAdminList } from '../../hooks/useAdminList';
import { errorMessage } from '../../lib/errors';
import { capitalize, formatDate } from '../../lib/format';
import { FilterChips } from '../ui/FilterChips';
import { LoadingState } from '../ui/LoadingState';
import { ConfirmButton } from './ConfirmButton';
import styles from './Admin.module.css';

const STATUSES = ['new', 'read', 'replied', 'closed'].map((value) => ({ value, label: capitalize(value) }));
const TOPICS = {
  purchase: 'Purchasing a piece',
  commission: 'Commission inquiry',
  merch: 'Editions or wholesale',
  press: 'Press or exhibition',
  other: 'General message',
};

const subjectOf = (message) => message.subject || TOPICS[message.topic] || 'Message';

const replyLink = (message) =>
  `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: ${subjectOf(message)}`)}`;

/** Contact messages and collector inquiries, newest first. */
export function Inbox() {
  const { items, error, reload } = useAdminList(getInbox);
  const [filter, setFilter] = useState('all');

  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!items) return <LoadingState message="Opening the inbox…" />;

  const perform = async (action) => {
    try {
      await action();
      reload();
    } catch (actionError) {
      toast.error(errorMessage(actionError, 'That did not work. Please try again.'));
    }
  };
  const visible = items.filter((message) => filter === 'all' || message.status === filter);

  return (
    <>
      <FilterChips label="Filter messages" options={[{ value: 'all', label: 'All' }, ...STATUSES]} value={filter} onChange={setFilter} />
      {visible.length === 0 && (
        <p className="muted">{items.length ? 'No messages with this status.' : 'No messages yet. New ones appear here.'}</p>
      )}
      <ul className={styles.list}>
        {visible.map((message) => (
          <li key={message.key}>
            <details className={styles.message}>
              <summary>
                <span className={message.status === 'new' ? 'badge badge--available' : 'badge'}>{message.status}</span>
                <strong>{subjectOf(message)}</strong>
                <span className="meta">{message.name} · {formatDate(message.created_at)}</span>
              </summary>
              <div className={styles.messageBody}>
                <p className={styles.messageText}>{message.message}</p>
                <div className={styles.actions}>
                  <a className="button button--primary button--sm" href={replyLink(message)}><LuReply className="icon icon--sm" aria-hidden="true" />Reply to {message.email}</a>
                  <select
                    className={`form-field ${styles.status}`}
                    aria-label="Message status"
                    value={message.status}
                    onChange={(event) => perform(() => setMessageStatus(message, event.target.value))}
                  >
                    {STATUSES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <ConfirmButton label="Delete message" confirmLabel="Delete for good" onConfirm={() => perform(() => deleteMessage(message))}>
                    <LuTrash2 className="icon icon--sm" aria-hidden="true" />Delete
                  </ConfirmButton>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
