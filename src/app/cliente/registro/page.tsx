
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import RegistroView from '@/components/cliente/registro-view';

function LoadingFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
      <Loader2 className="h-8 w-8 animate-spin" />
      <p className="mt-4">Cargando...</p>
    </div>
  );
}

export default function RegistroClientePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <RegistroView />
    </Suspense>
  );
}
