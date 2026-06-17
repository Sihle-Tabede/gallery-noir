import { cn } from '../../lib/utils';

function Textarea({ className, ...props }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn('form-field form-field--textarea', className)}
      {...props}
    />
  );
}

export { Textarea };