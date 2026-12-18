import { useRef, useState } from 'react';
import { LuImagePlus } from 'react-icons/lu';
import { uploadImage } from '../../api/admin';
import { errorMessage } from '../../lib/errors';
import { PICTURE_PROMPT } from '../../lib/journalText';
import { prepareImage } from '../../lib/prepareImage';
import styles from './Admin.module.css';

/** The text of a journal entry. Pictures are uploaded and placed where the cursor is. */
export function JournalEditor({ input, hintId, onChange }) {
  const textarea = useRef(null);
  const [state, setState] = useState({ uploading: false, error: '' });

  const addPicture = async (event) => {
    const picker = event.target;
    const [file] = picker.files;
    if (!file) return;
    const position = textarea.current.selectionStart;
    setState({ uploading: true, error: '' });
    try {
      const url = await uploadImage(await prepareImage(file));
      // Read the live text: the writer may have kept typing during the upload.
      const text = textarea.current.value;
      onChange(`${text.slice(0, position).trimEnd()}\n\n![${PICTURE_PROMPT}](${url})\n\n${text.slice(position).trimStart()}`.trim());
      setState({ uploading: false, error: '' });
    } catch (error) {
      setState({ uploading: false, error: errorMessage(error, 'The picture could not be added. Please try again.') });
    } finally {
      picker.value = '';
    }
  };

  return (
    <>
      <textarea rows={16} ref={textarea} {...input} />
      <div className={styles.bar}>
        <p id={hintId} className="form-hint">
          Leave an empty line between paragraphs. <code>## Heading</code> · <code>**bold**</code> · <code>*italic*</code> ·{' '}
          <code>- list</code> · <code>[link](https://…)</code>
        </p>
        <label className={`button button--outline button--sm ${styles.fileButton}`}>
          <LuImagePlus className="icon icon--sm" aria-hidden="true" />
          {state.uploading ? 'Adding…' : 'Add picture'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={state.uploading} onChange={addPicture} />
        </label>
      </div>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
    </>
  );
}
