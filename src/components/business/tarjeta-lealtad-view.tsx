
"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Client, VisitCardSettings, StampIcon } from "@/services/clientService";
import { getClient, updateVisitCardSettings } from "@/services/clientService";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Droplet, Coffee, Heart, Info } from "lucide-react";
import { VisitasRecompensaCard } from "@/components/cliente/visitas-recompensa-card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Switch } from "../ui/switch";
import { Alert, AlertDescription } from "../ui/alert";
import { cn } from "@/lib/utils";

const defaultSettings: VisitCardSettings = {
  enabled: true,
  title: 'TARJETA DE LEALTAD',
  description: '¡Realiza 9 compras y la #10 será GRATIS!',
  targetVisits: 10,
  stampIcon: 'logo',
  redemptionTitle: '¡Felicidades!',
  redemptionDescription: 'Completaste tu tarjeta de lealtad.',
  redemptionInstructions: 'Muestra esta pantalla en el mostrador para validar tu premio.'
};

export default function TarjetaLealtadView() {
  const { toast } = useToast();
  const [business, setBusiness] = useState<Client | null>(null);
  const [settings, setSettings] = useState<VisitCardSettings>(defaultSettings);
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
              ...defaultSettings,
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

  const handleEnabledChange = (enabled: boolean) => {
    setSettings(prev => ({ ...prev, enabled }));
  }

  const handleIconChange = (value: StampIcon) => {
    setSettings(prev => ({ ...prev, stampIcon: value }));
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
                Personaliza los textos, la meta de visitas y los íconos.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-2 p-4 border rounded-lg bg-muted/30">
                <Switch 
                  id="enabled"
                  checked={settings.enabled}
                  onCheckedChange={handleEnabledChange}
                />
                <Label htmlFor="enabled" className="text-lg">
                  {settings.enabled ? 'Tarjeta de Lealtad Habilitada' : 'Tarjeta de Lealtad Deshabilitada'}
                </Label>
              </div>

               {!settings.enabled && (
                  <Alert variant="destructive">
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        Mientras esté deshabilitada, la tarjeta de lealtad por visitas no será visible para tus clientes.
                      </AlertDescription>
                  </Alert>
               )}

               <fieldset disabled={!settings.enabled} className={cn("space-y-6", !settings.enabled && "opacity-60")}>
                  <div className="space-y-4 p-4 border rounded-lg">
                    <h3 className="font-semibold">Textos Principales</h3>
                    <div className="space-y-2">
                        <Label htmlFor="title">Título Principal</Label>
                        <Input id="title" name="title" value={settings.title} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Descripción / Recompensa Final</Label>
                        <Textarea id="description" name="description" value={settings.description} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="targetVisits">Visitas para la Recompensa</Label>
                        <Input id="targetVisits" name="targetVisits" type="number" min="2" max="20" value={settings.targetVisits} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="space-y-4 p-4 border rounded-lg">
                    <h3 className="font-semibold">Mensaje de Canje</h3>
                    <div className="space-y-2">
                        <Label htmlFor="redemptionTitle">Título del Modal de Canje</Label>
                        <Input id="redemptionTitle" name="redemptionTitle" value={settings.redemptionTitle} onChange={handleInputChange}/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="redemptionDescription">Descripción del Modal de Canje</Label>
                        <Textarea id="redemptionDescription" name="redemptionDescription" value={settings.redemptionDescription} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="redemptionInstructions">Instrucciones en el Modal de Canje</Label>
                        <Textarea id="redemptionInstructions" name="redemptionInstructions" value={settings.redemptionInstructions} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Ícono para cada Visita ("Sello")</Label>
                    <RadioGroup value={settings.stampIcon} onValueChange={handleIconChange} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Label htmlFor="icon-logo" className="border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                            <RadioGroupItem value="logo" id="icon-logo" className="sr-only"/>
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={business.logoUrl} alt="Logo" />
                                <AvatarFallback>{business.businessName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">Mi Logo</span>
                        </Label>
                        <Label htmlFor="icon-drop" className="border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                            <RadioGroupItem value="water-drop" id="icon-drop" className="sr-only"/>
                            <Droplet className="h-8 w-8 text-primary"/>
                            <span className="text-sm font-medium">Gota</span>
                        </Label>
                        <Label htmlFor="icon-coffee" className="border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                            <RadioGroupItem value="coffee" id="icon-coffee" className="sr-only"/>
                            <Coffee className="h-8 w-8 text-primary"/>
                            <span className="text-sm font-medium">Café</span>
                        </Label>
                        <Label htmlFor="icon-heart" className="border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                            <RadioGroupItem value="heart" id="icon-heart" className="sr-only"/>
                            <Heart className="h-8 w-8 text-primary"/>
                            <span className="text-sm font-medium">Corazón</span>
                        </Label>
                    </RadioGroup>
                  </div>
               </fieldset>

            </CardContent>
            <CardFooter>
              <Button onClick={handleSave} disabled={saving || !settings.enabled}>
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
                <CardContent className={cn(!settings.enabled && "opacity-50")}>
                    {settings.enabled ? (
                        <VisitasRecompensaCard 
                            customerSession={mockCustomerSession} 
                            business={{...business, visitCardSettings: settings}} // Pass current settings to preview
                            onSessionUpdate={() => {}} 
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-muted rounded-lg">
                            <Info className="h-8 w-8 text-muted-foreground mb-4"/>
                            <p className="text-muted-foreground">La tarjeta de lealtad está deshabilitada. Actívala para ver la previsualización.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
