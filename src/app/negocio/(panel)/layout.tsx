
"use client";

import { usePathname, useRouter } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Building, LogOut, LayoutDashboard, CreditCard, Settings, ScanLine, Users } from "lucide-react";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function BusinessPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [businessName, setBusinessName] = useState('Mi Negocio');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const session = localStorage.getItem('business-session');
    if (session) {
      setBusinessName(JSON.parse(session).businessName);
    } else {
      router.push('/negocio/login');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('business-session');
    router.push('/negocio/login');
  };

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex flex-col items-center text-center gap-2">
             <Building className="h-8 w-8 text-primary" />
             <h1 className="text-xl font-bold font-headline text-primary break-words w-full">
                {businessName}
             </h1>
          </div>
        </SidebarHeader>
        <SidebarMenu>
           <SidebarMenuItem>
            <Link href="/negocio/dashboard">
                <SidebarMenuButton tooltip="Dashboard" isActive={pathname === '/negocio/dashboard'}>
                <LayoutDashboard />
                Dashboard
                </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
           <SidebarMenuItem>
             <Link href="/negocio/registrar-puntos">
                <SidebarMenuButton tooltip="Registrar Puntos" isActive={pathname.startsWith('/negocio/registrar-puntos')}>
                <ScanLine />
                Registrar Puntos
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/negocio/clientes">
                <SidebarMenuButton tooltip="Clientes" isActive={pathname.startsWith('/negocio/clientes')}>
                <Users />
                Clientes
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/negocio/tarjetas">
                <SidebarMenuButton tooltip="Tarjetas" isActive={pathname.startsWith('/negocio/tarjetas')}>
                <CreditCard />
                Tarjetas Fidelidad
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
           <SidebarMenuItem>
            <Link href="/negocio/ajustes">
                <SidebarMenuButton tooltip="Ajustes" isActive={pathname === '/negocio/ajustes'}>
                <Settings />
                Ajustes
                </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-4">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold">Panel de Negocio</h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesión
          </Button>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
