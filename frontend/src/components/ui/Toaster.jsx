import { Toaster as Sonner } from 'sonner';
import { CircleCheck, Info, Loader2, OctagonX, TriangleAlert } from 'lucide-react';

export function Toaster() {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      className="toast-host"
      icons={{
        success: <CircleCheck className="icon icon--sm" />,
        info: <Info className="icon icon--sm" />,
        warning: <TriangleAlert className="icon icon--sm" />,
        error: <OctagonX className="icon icon--sm" />,
        loading: <Loader2 className="icon icon--sm" />,
      }}
      toastOptions={{ classNames: { description: 'toast__description' } }}
    />
  );
}
