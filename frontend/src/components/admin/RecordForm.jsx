import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { LuImagePlus } from 'react-icons/lu';
import { uploadImage } from '../../api/admin';
import { errorMessage } from '../../lib/errors';
import { prepareImage } from '../../lib/prepareImage';
import { toApi, toForm } from './fields';
import { JournalEditor } from './JournalEditor';
import styles from './Admin.module.css';

function Field({ field, value, onChange }) {
  const { name, label, type = 'text', hint, wide, options } = field;
  const id = `record-${name}`;

  if (type === 'checkbox') {
    return (
      <label className={clsx(styles.checkbox, styles.wide)} htmlFor={id}>
        <input id={id} type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
        {label}
      </label>
    );
  }

  const input = {
    id,
    name,
    value,
    className: 'form-field',
    onChange: (event) => onChange(event.target.value),
    required: field.required,
    maxLength: field.maxLength,
    'aria-describedby': hint || type === 'journal' ? `${id}-hint` : undefined,
  };
  return (
    <div className={clsx('field', wide && styles.wide)}>
      <label htmlFor={id} className="form-label">{label}</label>
      {type === 'select' && (
        <select {...input}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      )}
      {type === 'textarea' && <textarea rows={field.rows || 5} {...input} />}
      {type === 'journal' && <JournalEditor input={input} hintId={`${id}-hint`} onChange={onChange} />}
      {(type === 'text' || type === 'number') && (
        <input type={type} min={field.min} max={field.max} step={field.step} placeholder={field.placeholder} {...input} />
      )}
      {hint && <p id={`${id}-hint`} className="form-hint">{hint}</p>}
    </div>
  );
}

/** Creates or edits one artwork, edition or journal entry. The image is uploaded only when the form is saved. */
export function RecordForm({ fields, record, heading, onSave, onCancel }) {
  const [form, setForm] = useState(() => toForm(fields, record));
  const [image, setImage] = useState(null); // { blob, preview }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (image) URL.revokeObjectURL(image.preview);
  }, [image]);

  const chooseImage = async (event) => {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    setError('');
    try {
      const blob = await prepareImage(file);
      setImage({ blob, preview: URL.createObjectURL(blob) });
    } catch (imageError) {
      setError(errorMessage(imageError, 'This image could not be used.'));
    } finally {
      input.value = ''; // so the same file can be chosen again
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!image && !record) {
      setError('Choose an image first.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const values = toApi(fields, form);
      if (image) values.image_url = await uploadImage(image.blob);
      await onSave(values);
    } catch (saveError) {
      setError(errorMessage(saveError, 'This could not be saved. Please try again.'));
      setBusy(false);
    }
  };

  const preview = image?.preview || record?.image;

  return (
    <form onSubmit={handleSubmit} className={styles.editor}>
      <h2 className="h3">{heading}</h2>
      <fieldset disabled={busy} className={styles.editorLayout}>
        <div className={styles.imageField}>
          <div className={styles.preview}>
            {preview ? <img src={preview} alt="Preview" /> : <LuImagePlus className="icon" aria-hidden="true" />}
          </div>
          <label className={clsx('button button--outline button--sm', styles.fileButton)}>
            {preview ? 'Replace image' : 'Choose image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={chooseImage} />
          </label>
          <p className="form-hint">Resized for the web. Location data in the photo is removed.</p>
        </div>
        <div className={styles.fields}>
          {fields.map((field) => (
            <Field
              key={field.name}
              field={field}
              value={form[field.name]}
              onChange={(value) => setForm((current) => ({ ...current, [field.name]: value }))}
            />
          ))}
        </div>
      </fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="chip-group">
        <button type="submit" className="button button--primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="button button--ghost" disabled={busy} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
