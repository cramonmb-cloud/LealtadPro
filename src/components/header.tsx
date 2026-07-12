
"use client";

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export function Header({ 
  businessName = "Fidelidad App", 
  logoUrl,
  onBusinessNameClick,
  logoutRedirectPath = "/",
}: { 
  businessName?: string, 
  logoUrl?: string,
  onBusinessNameClick?: () => void,
  logoutRedirectPath?: string,
}) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('customer-session');
    router.push(logoutRedirectPath);
  };

  return (
    <header className="py-4 border-b border-primary/10">
      <div className="container mx-auto flex items-center justify-between px-4">
        <button 
          className="flex items-center gap-3 text-left transition-transform duration-200 hover:scale-105"
          onClick={onBusinessNameClick}
          disabled={!onBusinessNameClick}
        >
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
        </button>
         <Button variant="ghost" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar Sesión
        </Button>
      </div>
    </header>
  );
}
