
"use client";

import { usePathname } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Shield, Settings, Users, LayoutDashboard, LogOut, Building, UserShield } from "lucide-react";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getGeneralSettings } from '@/services/settingsService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [appName, setAppName] = useState('Lealtad Pro');
  const [appLogoUrl, setAppLogoUrl] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const settings = await getGeneralSettings();
        setAppName(settings.appName || 'Lealtad Pro');
        setAppLogoUrl(settings.appLogoUrl || '');
      } catch (error) {
        console.error("Failed to fetch app settings for layout", error);
      }
    };
    fetchSettings();
  }, []);

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-3">
             {appLogoUrl ? (
               <Avatar className="h-8 w-8">
                  <AvatarImage src={appLogoUrl} alt="App Logo" />
                  <AvatarFallback>
                      <Shield className="h-5 w-5 text-primary" />
                  </AvatarFallback>
               </Avatar>
             ) : <Shield className="h-8 w-8 text-primary" />}
             <h1 className="text-2xl font-bold font-headline text-primary">
                {appName}
             </h1>
          </div>
        </SidebarHeader>
        <SidebarMenu>
           <SidebarMenuItem>
            <Link href="/admin/dashboard">
                <SidebarMenuButton tooltip="Dashboard" isActive={pathname === '/admin/dashboard'}>
                <LayoutDashboard />
                Dashboard
                </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/admin/clientes">
                <SidebarMenuButton tooltip="Negocios" isActive={pathname.startsWith('/admin/clientes')}>
                <Building />
                Negocios
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <Link href="/admin/administradores">
                <SidebarMenuButton tooltip="Administradores" isActive={pathname.startsWith('/admin/administradores')}>
                <Users />
                Administradores
                </SidebarMenuButton>
             </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <Link href="/admin/ajustes">
                <SidebarMenuButton tooltip="Ajustes" isActive={pathname === '/admin/ajustes'}>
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

    
