import { Suspense, lazy, ComponentType } from 'react';
import { Spinner } from '@/components/ui/spinner';

interface LazyRouteProps {
  component: () => Promise<{ default: ComponentType<any> }>;
}

export function LazyRoute({ component }: LazyRouteProps) {
  const Component = lazy(component);
  
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Spinner className="w-8 h-8" />
        </div>
      }
    >
      <Component />
    </Suspense>
  );
}

