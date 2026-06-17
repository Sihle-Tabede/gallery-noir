import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from '../../lib/utils';

function Input({ className, type, ...props }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn('form-field', className)}
      {...props}
    />
  );
}

export { Input };