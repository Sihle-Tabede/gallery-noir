import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { LuX } from 'react-icons/lu';
import clsx from 'clsx';

export function Dialog(props) {
  return <DialogPrimitive.Root {...props} />;
}

export function DialogContent({ className, children, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="dialog__overlay" />
      <DialogPrimitive.Popup className={clsx('dialog__panel', className)} {...props}>
        {children}
        <DialogPrimitive.Close className="dialog__close" aria-label="Close">
          <LuX className="icon icon--sm" aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }) {
  return <DialogPrimitive.Title className={clsx('dialog__title', className)} {...props} />;
}
