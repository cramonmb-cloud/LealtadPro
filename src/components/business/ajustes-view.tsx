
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
import { updateClientTheme } from "@/services/clientService";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const themes = [
  { name: "light", label: "Claro (Default)", bg: "#F3F4F6", primary: "#8B5CF6" },
  { name: "dark", label: "Oscuro", bg: "#111827", primary: "#A78BFA" },
  { name: "ocean", label: "Océano", bg: "#EFF6FF", primary: "#3B82F6" },
  { name: "forest", label: "Bosque", bg: "#ECFDF5", primary: "#10B981" },
  { name: "sunset", label: "Atardecer", bg: "#FFF7ED", primary: "#EF4444" },
  { name: "desert", label: "Desierto", bg: "#FFFBEB", primary: "#EA580C" },
  { name: "neon", label: "Neón", bg: "#030712", primary: "#22D3EE" },
];

export default function AjustesView() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [businessData, setBusinessData] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionData = localStorage.getItem('business-session');
    if (sessionData) {
      const parsedData: Client = JSON.parse(sessionData);
      setBusinessData(parsedData);
      // Set the theme based on the business's preference on load
      if (parsedData.theme) {
          setTheme(parsedData.theme);
      }
    }
    setLoading(false);
  }, [setTheme]);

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

  const handleRequestModification = () => {
    toast({
      title: "Solicitud Enviada",
      description: "Se ha notificado al administrador para que revise tus datos.",
    });
  };

  if (!theme) {
    return null;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Ajustes</h2>
        <p className="text-muted-foreground">
          Personaliza la apariencia y consulta los datos de tu negocio.
        </p>
      </div>

      <Card>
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

      <Card>
        <CardHeader>
          <CardTitle>Información de tu Negocio</CardTitle>
          <CardDescription>
            Estos son los datos que tenemos registrados. No pueden ser modificados directamente.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <Loader2 className="h-6 w-6 animate-spin" /> Cargando...
            </div>
          ) : businessData ? (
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
    </div>
  );
}
