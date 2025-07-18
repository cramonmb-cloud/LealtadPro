
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Shield, Settings, Users, LayoutDashboard, LogOut, Building } from "lucide-react";
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminPanelLayout({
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
             <Shield className="h-8 w-8 text-primary" />
             <h1 className="text-2xl font-bold font-headline text-primary">
                Fidelidad
             </h1>
          </div>
        </SidebarHeader>
        <SidebarMenu>
           <SidebarMenuItem>
            <Link href="/admin/dashboard" legacyBehavior passHref>
                <SidebarMenuButton as="a" tooltip="Dashboard" isActive={pathname === '/admin/dashboard'}>
                <LayoutDashboard />
                Dashboard
                </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/admin/clientes" legacyBehavior passHref>
                <SidebarMenuButton as="a" tooltip="Negocios" isActive={pathname.startsWith('/admin/clientes')}>
                <Building />
                Negocios
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/admin/ajustes" legacyBehavior passHref>
                <SidebarMenuButton as="a" tooltip="Ajustes" isActive={pathname === '/admin/ajustes'}>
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
            <h1 className="text-xl font-semibold">Panel de Super Administrador</h1>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">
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
