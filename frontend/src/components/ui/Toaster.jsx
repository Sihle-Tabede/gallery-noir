import { Toaster as Sonner } from 'sonner';
import { LuCircleCheck, LuInfo, LuLoaderCircle, LuOctagonX, LuTriangleAlert } from 'react-icons/lu';

export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      className="toast-host"
      icons={{
        success: <LuCircleCheck className="icon icon--sm" aria-hidden="true" />,
        info: <LuInfo className="icon icon--sm" aria-hidden="true" />,
        warning: <LuTriangleAlert className="icon icon--sm" aria-hidden="true" />,
        error: <LuOctagonX className="icon icon--sm" aria-hidden="true" />,
        loading: <LuLoaderCircle className="icon icon--sm" aria-hidden="true" />,
      }}
      toastOptions={{ classNames: { description: 'toast__description' } }}
    />
  );
}
