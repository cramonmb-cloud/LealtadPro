
"use client";

import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import type { FooterSettings } from "@/services/settingsService";
import { getFooterSettings, saveFooterSettings } from "@/services/settingsService";
import { useToast } from "@/hooks/use-toast";

const themes = [
  { name: "light", label: "Claro (Default)", bg: "#F3F4F6", primary: "#8B5CF6" },
  { name: "dark", label: "Oscuro", bg: "#111827", primary: "#A78BFA" },
  { name: "ocean", label: "Océano", bg: "#EFF6FF", primary: "#3B82F6" },
  { name: "forest", label: "Bosque", bg: "#ECFDF5", primary: "#10B981" },
  { name: "sunset", label: "Atardecer", bg: "#FFF7ED", primary: "#EF4444" },
  { name: "desert", label: "Desierto", bg: "#FFFBEB", primary: "#EA580C" },
  { name: "neon", label: "Neón", bg: "#030712", primary: "#22D3EE" },
];

export default function AjustesPage() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [footerSettings, setFooterSettings] = useState<FooterSettings>({
    copyright: '',
    facebookUrl: '',
    twitterUrl: '',
    instagramUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const settings = await getFooterSettings();
        setFooterSettings(settings);
      } catch (error) {
        console.error("Error fetching settings: ", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los ajustes del pie de página.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFooterSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveFooterSettings = async () => {
    setSaving(true);
    try {
      await saveFooterSettings(footerSettings);
      toast({
        title: "Ajustes Guardados",
        description: "El pie de página se ha actualizado correctamente.",
      });
    } catch (error) {
      console.error("Error saving settings: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron guardar los ajustes del pie de página.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!isMounted || !theme) {
    return null;
  }

  return (
    <main className="flex-grow p-4 md:p-8 space-y-8">
      <div>
        <h2 className="text-2xl font-bold">Ajustes Generales</h2>
        <p className="text-muted-foreground">
          Personaliza la apariencia y el contenido de la plataforma.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tema de Color</CardTitle>
          <CardDescription>
            Selecciona la paleta de colores que se aplicará a toda la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {themes.map((t) => (
              <div key={t.name}>
                <button
                  onClick={() => setTheme(t.name)}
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
          <CardTitle>Ajustes del Pie de Página</CardTitle>
          <CardDescription>
            Configura los enlaces de redes sociales y el texto de copyright.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <Loader2 className="h-6 w-6 animate-spin" /> Cargando...
            </div>
          ) : (
            <>
              <div className="grid gap-2">
                <Label htmlFor="copyright">Texto de Copyright</Label>
                <Input id="copyright" name="copyright" value={footerSettings.copyright} onChange={handleInputChange} placeholder="© 2025 Fidelidad App. Todos los derechos reservados."/>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="facebookUrl">URL de Facebook</Label>
                  <Input id="facebookUrl" name="facebookUrl" value={footerSettings.facebookUrl} onChange={handleInputChange} placeholder="https://facebook.com/..."/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="twitterUrl">URL de Twitter</Label>
                  <Input id="twitterUrl" name="twitterUrl" value={footerSettings.twitterUrl} onChange={handleInputChange} placeholder="https://twitter.com/..."/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="instagramUrl">URL de Instagram</Label>
                  <Input id="instagramUrl" name="instagramUrl" value={footerSettings.instagramUrl} onChange={handleInputChange} placeholder="https://instagram.com/..."/>
                </div>
              </div>
            </>
          )}
        </CardContent>
        <CardFooter className="justify-end">
          <Button onClick={handleSaveFooterSettings} disabled={saving || loading}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Ajustes del Pie de Página
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
