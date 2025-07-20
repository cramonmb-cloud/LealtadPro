
"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Client, VisitCardSettings } from "@/services/clientService";
import { getClient, updateVisitCardSettings } from "@/services/clientService";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { VisitasRecompensaCard } from "@/components/cliente/visitas-recompensa-card";

export default function TarjetaLealtadView() {
  const { toast } = useToast();
  const [business, setBusiness] = useState<Client | null>(null);
  const [settings, setSettings] = useState<VisitCardSettings>({
    title: 'TARJETA DE LEALTAD',
    description: '¡Realiza 9 compras y la #10 será GRATIS!',
    targetVisits: 10,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const session = localStorage.getItem('business-session');
    if (session) {
      const client: Client = JSON.parse(session);
      const fetchBusiness = async () => {
        setLoading(true);
        try {
          const businessData = await getClient(client.id);
          if (businessData) {
            setBusiness(businessData);
            setSettings(businessData.visitCardSettings || {
              title: 'TARJETA DE LEALTAD',
              description: `¡Realiza ${businessData.visitCardSettings?.targetVisits || 9} compras y la #${businessData.visitCardSettings?.targetVisits || 10} será GRATIS!`,
              targetVisits: businessData.visitCardSettings?.targetVisits || 10,
            });
          }
        } catch (error) {
          toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los datos del negocio." });
        } finally {
          setLoading(false);
        }
      }
      fetchBusiness();
    } else {
      setLoading(false);
    }
  }, [toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: name === 'targetVisits' ? Number(value) : value
    }));
  };

  const handleSave = async () => {
    if (!business) return;
    setSaving(true);
    try {
      await updateVisitCardSettings(business.id, settings);
      setBusiness(prev => prev ? { ...prev, visitCardSettings: settings } : null);
      toast({ title: "Guardado", description: "La configuración de la tarjeta de lealtad ha sido actualizada." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "No se pudo guardar la configuración." });
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) {
    return <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 animate-spin" /> Cargando...</div>;
  }

  if (!business) {
    return <div>No se encontró la información del negocio.</div>;
  }
  
  const mockCustomerSession = {
    id: 'preview',
    fullName: 'Cliente Ejemplo',
    phone: '555-1234',
    visits: settings.targetVisits > 4 ? 4 : settings.targetVisits -1,
    points: 0,
    createdAt: new Date(),
    loyaltyCardId: 'preview-card',
    card: {
        id: 'preview-card',
        code: '123456',
        businessId: business.id,
        generatedAt: new Date(),
        status: 'Assigned' as const
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Tarjeta de Lealtad por Visitas</h2>
        <p className="text-muted-foreground">Configura cómo verán tus clientes su tarjeta de lealtad por visitas.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de la Tarjeta</CardTitle>
              <CardDescription>
                Personaliza los textos y la meta de visitas para la recompensa.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Título Principal</Label>
                <Input
                  id="title"
                  name="title"
                  value={settings.title}
                  onChange={handleInputChange}
                  placeholder="Ej: TARJETA DE LEALTAD"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Descripción / Recompensa</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={settings.description}
                  onChange={handleInputChange}
                  placeholder="Ej: ¡Acumula 9 visitas y la 10ma es gratis!"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetVisits">Visitas para la Recompensa</Label>
                <Input
                  id="targetVisits"
                  name="targetVisits"
                  type="number"
                  min="2"
                  max="20"
                  value={settings.targetVisits}
                  onChange={handleInputChange}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSave} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Cambios
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle>Previsualización en Vivo</CardTitle>
                    <CardDescription>Así verán la tarjeta tus clientes.</CardDescription>
                </CardHeader>
                <CardContent>
                    <VisitasRecompensaCard 
                        customerSession={mockCustomerSession} 
                        business={business}
                        onSessionUpdate={() => {}} 
                    />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
