
"use client";

import { usePathname, useRouter } from 'next/navigation';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Building, LogOut, LayoutDashboard, CreditCard, Settings, ScanLine, Users, Award, Shield, Ticket } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  const [businessLogo, setBusinessLogo] = useState<string | undefined>(undefined);
  const [isMounted, setIsMounted] = useState(false);
  const [activeView, setActiveView] = useState(pathname);
  const [isAdminViewing, setIsAdminViewing] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const session = localStorage.getItem('business-session');
    const adminViewing = localStorage.getItem('admin-viewing') === 'true';
    setIsAdminViewing(adminViewing);

    if (session) {
      const businessData = JSON.parse(session);
      setBusinessName(businessData.businessName);
      setBusinessLogo(businessData.logoUrl);
    } else if (!adminViewing) {
      router.push('/negocio/login');
    }

    // This observer will listen for changes on the data-active-view attribute
    // set by the dashboard modal to highlight the correct sidebar item
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'attributes' && mutation.attributeName === 'data-active-view') {
                const newPath = document.documentElement.getAttribute('data-active-view');
                setActiveView(newPath || pathname);
            }
        });
    });

    observer.observe(document.documentElement, {
        attributes: true 
    });
    
    // Set initial active view
    setActiveView(pathname);

    return () => {
        observer.disconnect();
    };

  }, [router, pathname]);


  const handleLogout = () => {
    localStorage.removeItem('business-session');
    router.push('/negocio/login');
  };

  const handleReturnToAdmin = () => {
    localStorage.removeItem('business-session');
    localStorage.removeItem('admin-viewing');
    router.push('/admin/clientes');
  };

  const menuItems = [
    { href: "/negocio/dashboard", tooltip: "Dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/negocio/registrar-puntos", tooltip: "Registrar Visita", icon: ScanLine, label: "Registrar Visita" },
    { href: "/negocio/clientes", tooltip: "Clientes", icon: Users, label: "Clientes" },
    { href: "/negocio/recompensas", tooltip: "Recompensas", icon: Award, label: "Recompensas" },
    { href: "/negocio/tarjeta-lealtad", tooltip: "Tarjeta de Lealtad", icon: Ticket, label: "Tarjeta de Lealtad" },
    { href: "/negocio/tarjetas", tooltip: "Generar Tarjetas", icon: CreditCard, label: "Generar" },
    { href: "/negocio/ajustes", tooltip: "Ajustes", icon: Settings, label: "Ajustes" },
  ];

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <>
      <head>
        <link rel="manifest" href="/negocio/manifest.webmanifest" />
      </head>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="p-4">
            <div className="flex flex-col items-center text-center gap-2">
              <Avatar className="h-16 w-16">
                  {businessLogo ? (
                      <AvatarImage src={businessLogo} alt={businessName} />
                  ) : (
                      <AvatarFallback><Building className="h-8 w-8 text-primary"/></AvatarFallback>
                  )}
              </Avatar>
              <h1 className="text-xl font-bold font-headline text-primary break-words w-full">
                  {businessName}
              </h1>
            </div>
          </SidebarHeader>
          <SidebarMenu>
            {menuItems.map(item => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                    <SidebarMenuButton tooltip={item.tooltip} isActive={activeView.startsWith(item.href)}>
                    <item.icon />
                    {item.label}
                    </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </Sidebar>
        <SidebarInset>
          <header className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold">Panel de Negocio</h1>
            </div>
            {isAdminViewing ? (
              <Button variant="outline" size="sm" onClick={handleReturnToAdmin}>
                <Shield className="mr-2 h-4 w-4" />
                Regresar al Admin
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Cerrar Sesión
              </Button>
            )}
          </header>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}
