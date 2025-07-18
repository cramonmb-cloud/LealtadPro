
import { LogOut } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export function Header({ 
  businessName = "Fidelidad App", 
  logoUrl 
}: { 
  businessName?: string, 
  logoUrl?: string 
}) {
  return (
    <header className="py-4 border-b border-primary/10">
      <div className="container mx-auto flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Avatar>
            {logoUrl ? (
              <AvatarImage src={logoUrl} alt={businessName} />
            ) : (
              <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
                {businessName.charAt(0)}
              </AvatarFallback>
            )}
          </Avatar>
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
