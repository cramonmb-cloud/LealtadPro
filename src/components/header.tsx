import { Award, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';

export function Header({ businessName = "Fidelidad App" }: { businessName?: string }) {
  return (
    <header className="py-4 border-b border-primary/10">
      <div className="container mx-auto flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-primary">
            {businessName}
          </h1>
        </div>
         <Button variant="ghost" asChild>
          <Link href="/">
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
          </Link>
        </Button>
      </div>
    </header>
  );
}
