
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Gift, Star, Activity, ScanLine, CreditCard, Settings, Loader2, Calendar, Footprints } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, Suspense, lazy } from "react";
import { getRecentTransactionsForBusiness, type EnrichedTransaction } from "@/services/customerService";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

// Lazy load components for the modal
const RegistrarPuntosView = lazy(() => import('@/components/business/registrar-puntos-view'));
const ClientesView = lazy(() => import('@/components/business/clientes-view'));
const TarjetasView = lazy(() => import('@/components/business/tarjetas-view'));
const AjustesView = lazy(() => import('@/components/business/ajustes-view'));


type ModalContent = {
  component: React.ComponentType,
  title: string,
  description: string,
  id: string,
};

const renderActivityTitle = (tx: EnrichedTransaction) => {
    switch (tx.type) {
        case 'points':
            return `ha acumulado ${tx.pointsAdded} puntos.`;
        case 'visit':
            return `ha registrado ${tx.visitsAdded} visita(s).`;
        case 'redemption':
            return `ha canjeado: ${tx.rewardName || 'una recompensa'}.`;
        default:
            return 'ha realizado una actividad.';
    }
}

const renderActivityDetails = (tx: EnrichedTransaction) => {
    switch (tx.type) {
        case 'points':
            return (
                <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-200">
                    <Star className="h-3 w-3 mr-1 text-yellow-500" />
                    +{tx.pointsAdded?.toLocaleString() || 0}
                </Badge>
            );
        case 'visit':
             return (
                <Badge variant="secondary">
                    <Footprints className="h-3 w-3 mr-1" />
                    +{tx.visitsAdded?.toLocaleString() || 0}
                </Badge>
            );
        case 'redemption':
             return (
                <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-200">
                    <Gift className="h-3 w-3 mr-1" />
                    -{(tx.pointsSpent || tx.visitsSpent)?.toLocaleString() || 0}
                </Badge>
            );
        default:
            return null;
    }
}


export default function BusinessDashboard() {
  const [recentActivity, setRecentActivity] = useState<EnrichedTransaction[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);
  
  const [modalContent, setModalContent] = useState<ModalContent | null>(null);
  
  // This state will be passed to the layout to highlight the correct menu item
  const [activeView, setActiveView] = useState<string>('dashboard');

  useEffect(() => {
    const fetchActivity = async () => {
      const session = localStorage.getItem('business-session');
      if (session) {
        const businessId = JSON.parse(session).id;
        try {
          const transactions = await getRecentTransactionsForBusiness(businessId, 5); // Limit to 5 recent
          setRecentActivity(transactions);
        } catch (error) {
          console.error("Failed to fetch recent activity:", error);
        } finally {
          setLoadingActivity(false);
        }
      } else {
        setLoadingActivity(false);
      }
    };
    fetchActivity();
  }, []);

  const quickAccessItems = [
    {
      id: 'registrar-puntos',
      title: "Registrar Puntos",
      description: "Escanea QR o busca clientes.",
      icon: ScanLine,
      component: RegistrarPuntosView,
    },
    {
      id: 'clientes',
      title: "Clientes",
      description: "Ver historial y miembros.",
      icon: Users,
      component: ClientesView,
    },
    {
      id: 'tarjetas',
      title: "Tarjetas",
      description: "Genera y gestiona tarjetas.",
      icon: CreditCard,
      component: TarjetasView,
    },
    {
      id: 'ajustes',
      title: "Ajustes",
      description: "Configura la apariencia.",
      icon: Settings,
      component: AjustesView,
    },
  ];

  const handleCardClick = (item: (typeof quickAccessItems)[0]) => {
    setModalContent({
      component: item.component,
      title: item.title,
      description: item.description,
      id: item.id
    });
    // This is passed to the parent layout through a data attribute
    // to highlight the correct sidebar item
    const root = document.documentElement;
    root.setAttribute('data-active-view', `/negocio/${item.id}`);
  };

  const handleModalClose = () => {
    setModalContent(null);
    const root = document.documentElement;
    root.setAttribute('data-active-view', '/negocio/dashboard');
  }

  return (
      <main className="flex-grow p-4 md:p-8 space-y-8">
         <div>
          <h2 className="text-2xl font-bold mb-4">Acceso Rápido</h2>
          <div className="grid gap-6 grid-cols-2 lg:grid-cols-4">
            {quickAccessItems.map((item) => (
              <button key={item.id} className="group text-left" onClick={() => handleCardClick(item)}>
                <Card className="hover:border-primary/80 hover:shadow-lg transition-all duration-300 h-full">
                  <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full">
                    <div className="p-4 bg-primary/10 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                       <item.icon className="h-8 w-8 text-primary" />
                    </div>
                    <p className="font-semibold text-lg">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Métricas de Mi Negocio</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Miembros Totales
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">152</div>
                <p className="text-xs text-muted-foreground">
                  +15 este mes
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Recompensas Canjeadas
                </CardTitle>
                <Gift className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">42</div>
                <p className="text-xs text-muted-foreground">
                  +8 esta semana
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Puntos Otorgados (Mes)</CardTitle>
                 <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12,540</div>
                <p className="text-xs text-muted-foreground">
                  +5% desde el mes pasado
                </p>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Visitas Recientes (24h)</CardTitle>
                 <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89</div>
                <p className="text-xs text-muted-foreground">
                  +12% desde ayer
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <div className="mt-8">
            <Card>
                <CardHeader>
                    <CardTitle>Actividad Reciente</CardTitle>
                    <CardDescription>Las últimas interacciones de tus clientes con el programa de lealtad.</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingActivity ? (
                     <div className="flex items-center justify-center h-24">
                        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Cargando actividad...
                     </div>
                  ) : recentActivity.length === 0 ? (
                    <p className="text-center text-muted-foreground h-24 flex items-center justify-center">No hay actividad reciente para mostrar.</p>
                  ) : (
                    <div className="space-y-4">
                      {recentActivity.map(tx => (
                        <div key={tx.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                              <div className="p-2 bg-muted rounded-full">
                                <Users className="h-5 w-5 text-muted-foreground" />
                              </div>
                              <div>
                                <p>
                                  <span className="font-semibold">{tx.customerName}</span> {renderActivityTitle(tx)}
                                </p>
                                <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                                  <Calendar className="h-3 w-3" />
                                  {tx.timestamp.toLocaleString()}
                                </p>
                              </div>
                          </div>
                          <div className="text-right">
                            {renderActivityDetails(tx)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
            </Card>
        </div>

        <Dialog open={!!modalContent} onOpenChange={(isOpen) => !isOpen && handleModalClose()}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                {modalContent && (
                    <>
                        <DialogHeader>
                            <DialogTitle>{modalContent.title}</DialogTitle>
                            <DialogDescription>{modalContent.description}</DialogDescription>
                        </DialogHeader>
                        <div className="flex-grow overflow-auto -mx-6 px-6">
                            <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin" /> Cargando...</div>}>
                                <modalContent.component />
                            </Suspense>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
      </main>
  );
}
