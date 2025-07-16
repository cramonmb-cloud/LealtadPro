
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Building, LogOut, LayoutDashboard, CreditCard } from "lucide-react";
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function BusinessPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-3">
             <Building className="h-8 w-8 text-primary" />
             <h1 className="text-2xl font-bold font-headline text-primary">
                Mi Negocio
             </h1>
          </div>
        </SidebarHeader>
        <SidebarMenu>
           <SidebarMenuItem>
            <Link href="/negocio/dashboard" legacyBehavior passHref>
                <SidebarMenuButton as="a" tooltip="Dashboard" isActive={pathname === '/negocio/dashboard'}>
                <LayoutDashboard />
                Dashboard
                </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/negocio/tarjetas" legacyBehavior passHref>
                <SidebarMenuButton as="a" tooltip="Tarjetas" isActive={pathname.startsWith('/negocio/tarjetas')}>
                <CreditCard />
                Tarjetas Fidelidad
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
          <Button variant="outline" size="sm" asChild>
            <Link href="/negocio/login">
              <LogOut className="mr-2 h-4 w-4" />
              Cerrar Sesión
            </Link>
          </Button>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
