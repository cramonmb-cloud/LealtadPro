import { Award } from 'lucide-react';

export function Header() {
  return (
    <header className="py-4 border-b border-primary/10">
      <div className="container mx-auto flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-primary">
            Fidelidad App
          </h1>
        </div>
      </div>
    </header>
  );
}
