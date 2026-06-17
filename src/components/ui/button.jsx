import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cn } from '../../lib/utils';

const variantClasses = {
  default: 'button--default',
  outline: 'button--outline',
  secondary: 'button--secondary',
  ghost: 'button--ghost',
  destructive: 'button--destructive',
  link: 'button--link',
};

const sizeClasses = {
  default: '',
  xs: 'button--sm',
  sm: 'button--sm',
  lg: 'button--lg',
  icon: 'button--icon',
  'icon-xs': 'button--icon-sm',
  'icon-sm': 'button--icon-sm',
  'icon-lg': 'button--icon-lg',
};

function Button({ className, variant = 'default', size = 'default', ...props }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn('button', variantClasses[variant], sizeClasses[size], className)}
      {...props}
    />
  );
}

export { Button };