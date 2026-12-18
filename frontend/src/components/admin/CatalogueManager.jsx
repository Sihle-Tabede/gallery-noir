import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuBadgeCheck, LuEye, LuPencil, LuPlus, LuTrash2 } from 'react-icons/lu';
import { toast } from 'sonner';
import { useAdminList } from '../../hooks/useAdminList';
import { errorMessage } from '../../lib/errors';
import { pluralize } from '../../lib/format';
import { LoadingState } from '../ui/LoadingState';
import { ConfirmButton } from './ConfirmButton';
import { RecordForm } from './RecordForm';
import styles from './Admin.module.css';

/**
 * Lists, adds, edits and deletes one kind of record. `describe` returns the line under its
 * title; `viewPath` links to its public page, when it has one.
 */
export function CatalogueManager({ source, fields, noun, plural, describe, viewPath }) {
  const { items, error, reload } = useAdminList(source.list);
  const [editing, setEditing] = useState(null); // a record, or {} for a new one
  const [busy, setBusy] = useState(false);

  if (editing) {
    const isNew = !editing.id;
    return (
      <RecordForm
        fields={fields}
        record={isNew ? null : editing}
        heading={isNew ? `New ${noun}` : editing.title || editing.name}
        onCancel={() => setEditing(null)}
        onSave={async (values) => {
          await (isNew ? source.create(values) : source.update(editing.id, values));
          setEditing(null);
          toast.success('Saved');
          reload();
        }}
      />
    );
  }

  if (error) return <p className="form-error" role="alert">{error}</p>;
  if (!items) return <LoadingState />;

  const perform = async (action, success) => {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      reload();
    } catch (actionError) {
      toast.error(errorMessage(actionError, 'That did not work. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className={styles.bar}>
        <p className="muted">{pluralize(items.length, noun, plural)}</p>
        <button type="button" className="button button--primary button--sm" onClick={() => setEditing({})}>
          <LuPlus className="icon icon--sm" aria-hidden="true" /> Add {noun}
        </button>
      </div>
      <ul className={styles.list}>
        {items.map((item) => {
          const title = item.title || item.name;
          return (
            <li key={item.id} className={styles.row}>
              <img src={item.image} alt="" loading="lazy" className={styles.thumb} />
              <div className={styles.rowText}>
                <strong>{title}</strong>
                <span className="meta">{describe(item)}</span>
              </div>
              <div className={styles.actions}>
                {item.status === 'available' && (
                  <ConfirmButton
                    label={`Mark ${title} as sold`}
                    confirmLabel="Yes, it is sold"
                    disabled={busy}
                    onConfirm={() => perform(() => source.update(item.id, { status: 'sold' }), `${title} is marked as sold`)}
                  >
                    <LuBadgeCheck className="icon icon--sm" aria-hidden="true" />Mark sold
                  </ConfirmButton>
                )}
                {viewPath && <Link to={viewPath(item)} className="button button--ghost button--sm" aria-label={`View ${title}`}><LuEye className="icon icon--sm" aria-hidden="true" />View</Link>}
                <button type="button" className="button button--outline button--sm" aria-label={`Edit ${title}`} disabled={busy} onClick={() => setEditing(item)}>
                  <LuPencil className="icon icon--sm" aria-hidden="true" />Edit
                </button>
                <ConfirmButton
                  label={`Delete ${title}`}
                  confirmLabel="Delete for good"
                  disabled={busy}
                  onConfirm={() => perform(() => source.remove(item.id), `${title} was deleted`)}
                >
                  <LuTrash2 className="icon icon--sm" aria-hidden="true" />Delete
                </ConfirmButton>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
