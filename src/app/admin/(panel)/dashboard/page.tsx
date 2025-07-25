
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Gift, Star, Building, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { getClients } from "@/services/clientService";
import { getAllCustomersAndTransactions, getGlobalRecentTransactions } from "@/services/customerService";
import type { EnrichedTransaction } from "@/services/customerService";
import { ActivityFeed } from "@/components/activity-feed";

interface GlobalMetrics {
    activeBusinesses: number;
    totalMembers: number;
    rewardsRedeemed: number;
    pointsIssued: number;
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<GlobalMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<EnrichedTransaction[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
        setLoading(true);
        setLoadingActivity(true);
        try {
            const [clients, { customers, transactions }, activity] = await Promise.all([
                getClients(),
                getAllCustomersAndTransactions(),
                getGlobalRecentTransactions(10)
            ]);

            const activeBusinesses = clients.filter(c => c.status === 'active').length;
            const totalMembers = customers.length;
            const rewardsRedeemed = transactions.filter(t => t.type === 'redemption').length;
            const pointsIssued = transactions
                .filter(t => t.type === 'points')
                .reduce((sum, t) => sum + (t.pointsAdded || 0), 0);
            
            setMetrics({
                activeBusinesses,
                totalMembers,
                rewardsRedeemed,
                pointsIssued
            });
            setRecentActivity(activity);

        } catch (error) {
            console.error("Failed to fetch global dashboard data:", error);
        } finally {
            setLoading(false);
            setLoadingActivity(false);
        }
    };
    
    fetchDashboardData();
  }, []);

  const MetricCard = ({ title, value, icon: Icon }: { title: string; value?: number; icon: React.ElementType }) => (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {title}
          </CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {loading ? (
             <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
             <div className="text-2xl font-bold">{value?.toLocaleString() ?? '0'}</div>
          )}
        </CardContent>
      </Card>
  )

  return (
      <main className="flex-grow p-4 md:p-8">
        <h2 className="text-2xl font-bold mb-6">Métricas Globales</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard title="Negocios Activos" value={metrics?.activeBusinesses} icon={Building} />
          <MetricCard title="Total Miembros Fidelidad" value={metrics?.totalMembers} icon={Users} />
          <MetricCard title="Recompensas Canjeadas" value={metrics?.rewardsRedeemed} icon={Gift} />
          <MetricCard title="Puntos Emitidos" value={metrics?.pointsIssued} icon={Star} />
        </div>
        <div className="mt-8">
            <Card>
                <CardHeader>
                    <CardTitle>Actividad Reciente Global</CardTitle>
                    <CardDescription>Un feed de las últimas transacciones en toda la plataforma.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ActivityFeed transactions={recentActivity} loading={loadingActivity} />
                </CardContent>
            </Card>
        </div>
      </main>
  );
}
