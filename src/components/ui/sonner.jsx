import { Toaster as Sonner } from 'sonner';
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from 'lucide-react';

const Toaster = ({ ...props }) => {
  return (
    <Sonner
      theme="dark"
      className="toast-host"
      icons={{
        success: <CircleCheckIcon className="icon icon--sm" />,
        info: <InfoIcon className="icon icon--sm" />,
        warning: <TriangleAlertIcon className="icon icon--sm" />,
        error: <OctagonXIcon className="icon icon--sm" />,
        loading: <Loader2Icon className="icon icon--sm icon--spin" />,
      }}
      toastOptions={{
        classNames: {
          toast: 'toast',
          description: 'toast__description',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
