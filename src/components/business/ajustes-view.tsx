
"use client";

import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import type { Client } from "@/services/clientService";
import { getClient, updateClientTheme, updateClient } from "@/services/clientService";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, ShieldAlert, BadgeInfo, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";

const themes = [
  { name: "light", label: "Claro", bg: "#F3F4F6", primary: "#8B5CF6" },
  { name: "dark", label: "Oscuro", bg: "#111827", primary: "#A78BFA" },
  { name: "ocean", label: "Océano (Default)", bg: "#EFF6FF", primary: "#3B82F6" },
  { name: "forest", label: "Bosque", bg: "#ECFDF5", primary: "#10B981" },
  { name: "sunset", label: "Atardecer", bg: "#FFF7ED", primary: "#EF4444" },
  { name: "desert", label: "Desierto", bg: "#FFFBEB", primary: "#EA580C" },
  { name: "neon", label: "Neón", bg: "#030712", primary: "#22D3EE" },
];

const levelColorPresets = [
  { name: "Bronce Elegante", value: "linear-gradient(135deg, #a17f65 0%, #d4b59e 100%)" },
  { name: "Plata Premium", value: "linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)" },
  { name: "Oro Imperial", value: "linear-gradient(135deg, #ffe259 0%, #ffa751 100%)" },
  { name: "Platinum VIP", value: "linear-gradient(135deg, #1f4037 0%, #99f2c8 100%)" },
  { name: "Zafiro Místico", value: "linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)" },
  { name: "Rubí Exclusivo", value: "linear-gradient(135deg, #cb2d3e 0%, #ef473a 100%)" },
  { name: "Carbono Oscuro", value: "linear-gradient(135deg, #141e30 0%, #243b55 100%)" },
];

export default function AjustesView() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [businessData, setBusinessData] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [levelsEnabled, setLevelsEnabled] = useState(false);
  const [levels, setLevels] = useState<any[]>([
    { name: 'Bronce', threshold: 10, color: 'linear-gradient(135deg, #a17f65 0%, #d4b59e 100%)' },
    { name: 'Plata', threshold: 50, color: 'linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)' },
    { name: 'Oro', threshold: 100, color: 'linear-gradient(135deg, #ffe259 0%, #ffa751 100%)' }
  ]);

  useEffect(() => {
    const fetchBusinessData = async () => {
        const sessionData = localStorage.getItem('business-session');
        if (sessionData) {
            const parsedData: Client = JSON.parse(sessionData);
            try {
                // Fetch the latest data from the server to ensure it's fresh
                const freshData = await getClient(parsedData.id);
                if (freshData) {
                    setBusinessData(freshData);
                    // Set the theme based on the business's preference on load
                    if (freshData.theme) {
                        setTheme(freshData.theme);
                    }
                } else {
                     setBusinessData(parsedData); // fallback to session data
                }
            } catch (error) {
                console.error("Failed to fetch fresh business data", error);
                setBusinessData(parsedData); // fallback to session data
            }
        }
        setLoading(false);
    };
    fetchBusinessData();
  }, [setTheme]);

  useEffect(() => {
    if (businessData) {
      setLevelsEnabled(businessData.levelsEnabled || false);
      if (businessData.levels && businessData.levels.length > 0) {
        setLevels(businessData.levels);
      }
    }
  }, [businessData]);

  const handleSaveLevels = async (enabled: boolean, levelsList: any[]) => {
    if (businessData) {
      try {
        await updateClient(businessData.id, { 
          levelsEnabled: enabled, 
          levels: levelsList 
        });
        const updatedBusinessData = { 
          ...businessData, 
          levelsEnabled: enabled, 
          levels: levelsList 
        };
        setBusinessData(updatedBusinessData);
        localStorage.setItem('business-session', JSON.stringify(updatedBusinessData));
        
        toast({
          title: "Niveles de Clientes Actualizados",
          description: "La configuración de niveles ha sido guardada correctamente.",
        });
      } catch (error) {
        console.error("Failed to update levels:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudo guardar la configuración de niveles.",
        });
      }
    }
  };

  const handleThemeChange = async (newTheme: string) => {
      setTheme(newTheme); // Apply theme immediately for visual feedback
      if (businessData) {
        try {
            await updateClientTheme(businessData.id, newTheme);
            // Update theme in local storage session as well
            const updatedBusinessData = { ...businessData, theme: newTheme };
            setBusinessData(updatedBusinessData);
            localStorage.setItem('business-session', JSON.stringify(updatedBusinessData));
            
            toast({
                title: "Tema Actualizado",
                description: `El tema se ha cambiado a ${newTheme}. Este cambio se aplicará a tus clientes.`,
            });
        } catch (error) {
            console.error("Failed to update theme:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "No se pudo guardar la preferencia de tema.",
            });
        }
      }
  };

  const cardColorPresets = [
    { name: "Ocean Gradient", value: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)", bg: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)" },
    { name: "Forest Gradient", value: "linear-gradient(135deg, #10B981 0%, #047857 100%)", bg: "linear-gradient(135deg, #10B981 0%, #047857 100%)" },
    { name: "Sunset Gradient", value: "linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)", bg: "linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)" },
    { name: "Desert Gradient", value: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)", bg: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)" },
    { name: "Neon Gradient", value: "linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)", bg: "linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)" },
    { name: "Obsidian Gradient", value: "linear-gradient(135deg, #1F2937 0%, #111827 100%)", bg: "linear-gradient(135deg, #1F2937 0%, #111827 100%)" },
    { name: "Purple Gradient", value: "linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)", bg: "linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)" },
    { name: "Rose Gold Gradient", value: "linear-gradient(135deg, #FDA4AF 0%, #E11D48 100%)", bg: "linear-gradient(135deg, #FDA4AF 0%, #E11D48 100%)" },
  ];

  const handleCardColorChange = async (newColor: string) => {
    if (businessData) {
      try {
        await updateClient(businessData.id, { cardColor: newColor });
        const updatedBusinessData = { ...businessData, cardColor: newColor };
        setBusinessData(updatedBusinessData);
        localStorage.setItem('business-session', JSON.stringify(updatedBusinessData));
        
        toast({
          title: "Color de Tarjeta Actualizado",
          description: "El color de la tarjeta de fidelidad ha sido actualizado correctamente.",
        });
      } catch (error) {
        console.error("Failed to update card color:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudo guardar el color de la tarjeta.",
        });
      }
    }
  };
  const handleExpirationChange = async (value: number, unit: 'hours' | 'days') => {
    if (businessData) {
      try {
        await updateClient(businessData.id, { 
          cardExpirationValue: value, 
          cardExpirationUnit: unit 
        });
        const updatedBusinessData = { 
          ...businessData, 
          cardExpirationValue: value, 
          cardExpirationUnit: unit 
        };
        setBusinessData(updatedBusinessData);
        localStorage.setItem('business-session', JSON.stringify(updatedBusinessData));
        
        toast({
          title: "Caducidad Actualizada",
          description: `Las tarjetas temporales caducarán en ${value} ${unit === 'days' ? 'días' : 'horas'}.`,
        });
      } catch (error) {
        console.error("Failed to update expiration settings:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudo guardar la preferencia de caducidad.",
        });
      }
    }
  };

  const handleRequestModification = () => {
    toast({
      title: "Solicitud Enviada",
      description: "Se ha notificado al administrador para que revise tus datos.",
    });
  };

  if (loading || !theme) {
     return <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 animate-spin" /> Cargando...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Ajustes</h2>
        <p className="text-muted-foreground">
          Personaliza la apariencia y consulta los datos de tu negocio.
        </p>
      </div>

      <Tabs defaultValue="negocio" className="w-full space-y-6">
        <TabsList className="grid w-full grid-cols-4 max-w-2xl">
          <TabsTrigger value="negocio" className="flex items-center gap-2">
            <BadgeInfo className="h-4 w-4" /> Datos de Negocio
          </TabsTrigger>
          <TabsTrigger value="apariencia" className="flex items-center gap-2">
            <Palette className="h-4 w-4" /> Apariencia
          </TabsTrigger>
          <TabsTrigger value="reglas" className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" /> Reglas de Caducidad
          </TabsTrigger>
          <TabsTrigger value="niveles" className="flex items-center gap-2">
            <Award className="h-4 w-4" /> Niveles de Clientes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="apariencia" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Tema de Color</CardTitle>
              <CardDescription>
                Selecciona la paleta de colores que verán tus clientes en su panel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {themes.map((t) => (
                  <div key={t.name}>
                    <button
                      onClick={() => handleThemeChange(t.name)}
                      className={cn(
                        "w-full rounded-lg border-2 p-1 transition-all",
                        theme === t.name ? "border-primary" : "border-transparent"
                      )}
                    >
                      <div className="w-full rounded-md p-4" style={{ backgroundColor: t.bg }}>
                        <div className="flex items-center gap-2">
                           <div className="h-6 w-6 rounded-full" style={{ backgroundColor: t.primary }} />
                           <div className="h-4 w-12 rounded-full opacity-70" style={{ backgroundColor: t.primary }} />
                        </div>
                      </div>
                    </button>
                     <div className="mt-2 flex items-center justify-center font-medium text-sm">
                        {theme === t.name && <Check className="w-4 h-4 mr-1 text-primary"/>}
                        {t.label}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Personalizar Tarjeta de Lealtad</CardTitle>
              <CardDescription>
                Selecciona el fondo y color de tu tarjeta digital que verán los clientes en la pantalla de bienvenida y registro.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cardColorPresets.map((preset) => (
                  <div key={preset.name} className="flex flex-col items-center">
                    <button
                      onClick={() => handleCardColorChange(preset.value)}
                      className={cn(
                        "w-full aspect-[1.586/1] rounded-xl border-2 p-1 transition-all shadow-md overflow-hidden relative",
                        businessData?.cardColor === preset.value ? "border-primary scale-[1.02]" : "border-transparent hover:scale-[1.01]"
                      )}
                    >
                      <div className="w-full h-full rounded-lg" style={{ background: preset.bg }} />
                      {businessData?.cardColor === preset.value && (
                        <div className="absolute top-2 right-2 bg-white rounded-full p-0.5 shadow">
                          <Check className="w-3 h-3 text-primary" />
                        </div>
                      )}
                    </button>
                    <span className="mt-1.5 text-xs font-medium text-muted-foreground">{preset.name}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex flex-col gap-2 pt-4 border-t">
                <Label htmlFor="custom-card-color">Color Personalizado (Hex / CSS Gradient)</Label>
                <div className="flex gap-3">
                  <Input 
                    id="custom-card-color" 
                    type="text" 
                    placeholder="Ej. linear-gradient(135deg, #ff007f 0%, #7f00ff 100%) o #ff007f" 
                    value={businessData?.cardColor || ''}
                    onChange={(e) => handleCardColorChange(e.target.value)}
                    className="font-mono text-sm max-w-lg"
                  />
                  <input 
                    type="color" 
                    value={businessData?.cardColor?.startsWith('#') ? businessData.cardColor : '#3B82F6'} 
                    onChange={(e) => handleCardColorChange(e.target.value)}
                    className="w-12 h-10 rounded border p-1 cursor-pointer shrink-0"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">Puedes escribir un color hexadecimal estándar (como #ff0000) o un degradado CSS linear-gradient completo.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reglas" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Caducidad de Tarjetas ("Reg. x Cliente")</CardTitle>
              <CardDescription>
                Configura el tiempo máximo que tienen los clientes para completar su registro después de haber generado una tarjeta temporal desde su link. Si no completan su registro en este plazo, la tarjeta se eliminará automáticamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                <div className="w-full md:w-auto flex-grow max-w-xs">
                  <Label htmlFor="expiration-value">Tiempo de Caducidad</Label>
                  <Input
                    id="expiration-value"
                    type="number"
                    min="1"
                    value={businessData?.cardExpirationValue || ''}
                    onChange={(e) => handleExpirationChange(Number(e.target.value), businessData?.cardExpirationUnit || 'days')}
                    placeholder="Ej. 3"
                    className="mt-1"
                  />
                </div>
                <div className="w-full md:w-auto">
                  <Label htmlFor="expiration-unit">Unidad de Tiempo</Label>
                  <select
                    id="expiration-unit"
                    value={businessData?.cardExpirationUnit || 'days'}
                    onChange={(e) => handleExpirationChange(businessData?.cardExpirationValue || 3, e.target.value as 'hours' | 'days')}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-1 md:w-36"
                  >
                    <option value="hours">Horas</option>
                    <option value="days">Días</option>
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                * Nota: Las tarjetas generadas directamente por el negocio ("Sin Asignar") jamás caducan.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="negocio" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Información de tu Negocio</CardTitle>
              <CardDescription>
                Estos son los datos que tenemos registrados. No pueden ser modificados directamente.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              {businessData ? (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="businessName">Nombre del Negocio</Label>
                      <Input id="businessName" value={businessData.businessName} readOnly />
                    </div>
                     <div className="grid gap-2">
                      <Label htmlFor="ownerName">Nombre del Dueño</Label>
                      <Input id="ownerName" value={businessData.ownerName} readOnly />
                    </div>
                  </div>
                   <div className="grid gap-2">
                    <Label htmlFor="address">Domicilio</Label>
                    <Input id="address" value={businessData.address} readOnly />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Teléfono</Label>
                      <Input id="phone" value={businessData.phone} readOnly />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="user">Usuario</Label>
                      <Input id="user" value={businessData.user} readOnly />
                    </div>
                  </div>
                   <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>¿Necesitas cambiar algo?</AlertTitle>
                      <AlertDescription>
                        Si alguno de tus datos es incorrecto, por favor contacta al administrador del sistema o usa el botón de solicitar modificación.
                      </AlertDescription>
                    </Alert>
                </>
              ) : (
                 <p className="text-muted-foreground">No se pudieron cargar los datos del negocio.</p>
              )}
            </CardContent>
            <CardFooter className="justify-end">
              <Button onClick={handleRequestModification} disabled={loading || !businessData}>
                Solicitar Modificación
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="niveles" className="space-y-6">
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Niveles de Clientes</CardTitle>
                  <CardDescription>
                    Habilita y personaliza categorías/niveles para incentivar a tus clientes en base a sus consumos (puntos o visitas).
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="levels-toggle" className="cursor-pointer font-semibold text-sm">Habilitado</Label>
                  <Switch 
                    id="levels-toggle" 
                    checked={levelsEnabled} 
                    onCheckedChange={(checked) => {
                      setLevelsEnabled(checked);
                      handleSaveLevels(checked, levels);
                    }} 
                  />
                </div>
              </div>
            </CardHeader>
            {levelsEnabled && (
              <CardContent className="space-y-6 animate-in fade-in duration-300">
                <div className="grid gap-6">
                  {levels.map((level, idx) => (
                    <div key={idx} className="flex flex-col gap-4 p-4 border rounded-xl bg-muted/40 relative">
                      <div className="flex-1 space-y-3">
                        <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                          <Award className="h-4 w-4" /> Nivel {idx + 1}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor={`level-name-${idx}`}>Nombre del Nivel</Label>
                            <Input
                              id={`level-name-${idx}`}
                              value={level.name}
                              onChange={(e) => {
                                const newLevels = [...levels];
                                newLevels[idx].name = e.target.value;
                                setLevels(newLevels);
                              }}
                              placeholder="Ej. Bronce"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor={`level-threshold-${idx}`}>Límite / Umbral (Mínimo de puntos/visitas)</Label>
                            <Input
                              id={`level-threshold-${idx}`}
                              type="number"
                              min="0"
                              value={level.threshold}
                              onChange={(e) => {
                                const newLevels = [...levels];
                                newLevels[idx].threshold = Number(e.target.value);
                                setLevels(newLevels);
                              }}
                              placeholder="Ej. 10"
                            />
                          </div>
                        </div>
                        <div className="space-y-2 pt-2">
                          <Label>Color del Nivel (Hex o Degradado)</Label>
                          <div className="flex gap-2">
                            <Input
                              value={level.color}
                              onChange={(e) => {
                                const newLevels = [...levels];
                                newLevels[idx].color = e.target.value;
                                setLevels(newLevels);
                              }}
                              className="font-mono text-xs max-w-sm"
                            />
                            <input 
                              type="color" 
                              value={level.color.startsWith('#') ? level.color : '#bdc3c7'} 
                              onChange={(e) => {
                                const newLevels = [...levels];
                                newLevels[idx].color = e.target.value;
                                setLevels(newLevels);
                              }}
                              className="w-10 h-10 rounded border cursor-pointer shrink-0"
                            />
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {levelColorPresets.map((preset) => (
                              <button
                                key={preset.name}
                                type="button"
                                onClick={() => {
                                  const newLevels = [...levels];
                                  newLevels[idx].color = preset.value;
                                  setLevels(newLevels);
                                }}
                                className="h-6 px-2 text-[10px] font-semibold text-white rounded border border-white/20 transition-all hover:scale-105"
                                style={{ background: preset.value }}
                              >
                                {preset.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-2 border-t pt-4">
                  <Button 
                    onClick={() => handleSaveLevels(levelsEnabled, levels)}
                    className="px-6"
                  >
                    Guardar Configuración de Niveles
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
