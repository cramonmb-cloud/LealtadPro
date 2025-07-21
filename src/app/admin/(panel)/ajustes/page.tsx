
"use client";

import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2, UploadCloud, Shield, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState, useRef } from "react";
import type { GeneralSettings } from "@/services/settingsService";
import { getGeneralSettings, saveGeneralSettings } from "@/services/settingsService";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageCropper } from "@/components/admin/ImageCropper";
import { uploadAppLogo, deleteAppLogo } from "@/services/storageService";
import imageCompression from "browser-image-compression";

const themes = [
  { name: "light", label: "Claro", bg: "#F3F4F6", primary: "#8B5CF6" },
  { name: "dark", label: "Oscuro", bg: "#111827", primary: "#A78BFA" },
  { name: "ocean", label: "Océano (Default)", bg: "#EFF6FF", primary: "#3B82F6" },
  { name: "forest", label: "Bosque", bg: "#ECFDF5", primary: "#10B981" },
  { name: "sunset", label: "Atardecer", bg: "#FFF7ED", primary: "#EF4444" },
  { name: "desert", label: "Desierto", bg: "#FFFBEB", primary: "#EA580C" },
  { name: "neon", label: "Neón", bg: "#030712", primary: "#22D3EE" },
];

export default function AjustesPage() {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [settings, setSettings] = useState<GeneralSettings>({
    appName: 'LealtApp',
    appLogoUrl: '',
    copyright: '',
    facebookUrl: '',
    twitterUrl: '',
    instagramUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [croppedLogo, setCroppedLogo] = useState<Blob | null>(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const fetchedSettings = await getGeneralSettings();
        setSettings(fetchedSettings);
      } catch (error) {
        console.error("Error fetching settings: ", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los ajustes.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [toast]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };
  
  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: 512,
          useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
      setImageToCrop(URL.createObjectURL(compressedFile));
      e.target.value = ''; // Reset file input
    }
  };
  
  const onCropComplete = (croppedImageBlob: Blob) => {
      setCroppedLogo(croppedImageBlob);
      setSettings(prev => ({ ...prev, appLogoUrl: URL.createObjectURL(croppedImageBlob) }));
      setLogoRemoved(false);
      setImageToCrop(null);
  };
  
  const handleRemoveLogo = () => {
    setSettings(prev => ({ ...prev, appLogoUrl: '' }));
    setCroppedLogo(null);
    setLogoRemoved(true);
  };


  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      let finalSettings = { ...settings };

      if (croppedLogo) {
        const newLogoUrl = await uploadAppLogo(croppedLogo);
        finalSettings.appLogoUrl = newLogoUrl;
        setLogoRemoved(false); // A new logo was uploaded
      } else if (logoRemoved) {
        await deleteAppLogo();
        finalSettings.appLogoUrl = '';
      }

      await saveGeneralSettings(finalSettings);
      setSettings(finalSettings);
      
      toast({
        title: "Ajustes Guardados",
        description: "Los ajustes de la aplicación se han actualizado correctamente.",
      });
      // Force a reload to reflect name/logo changes in the layout
      window.location.reload();
    } catch (error) {
      console.error("Error saving settings: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron guardar los ajustes.",
      });
    } finally {
      setSaving(false);
      setLogoRemoved(false);
    }
  };

  if (!isMounted || !theme) {
    return null;
  }

  return (
    <>
    <main className="flex-grow p-4 md:p-8 space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Ajustes Generales</h2>
          <p className="text-muted-foreground">
            Personaliza la apariencia y el contenido de la plataforma.
          </p>
        </div>
        <Button onClick={handleSaveSettings} disabled={saving || loading}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Todos los Ajustes
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Identidad de la Aplicación</CardTitle>
          <CardDescription>
            Configura el nombre y el logotipo que se mostrarán en toda la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid gap-2">
                <Label htmlFor="appName">Nombre de la Aplicación</Label>
                <Input id="appName" name="appName" value={settings.appName} onChange={handleInputChange} placeholder="LealtApp"/>
            </div>
             <div className="grid gap-2">
                <Label>Logotipo Principal</Label>
                <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                    <AvatarImage src={settings.appLogoUrl} alt="Logo"/>
                    <AvatarFallback>
                        <Shield/>
                    </AvatarFallback>
                </Avatar>
                <div className="flex flex-col sm:flex-row gap-2">
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={saving}>
                        <UploadCloud className="mr-2" />
                        Cambiar Logotipo
                    </Button>
                    <Button type="button" variant="destructive" onClick={handleRemoveLogo} disabled={saving || !settings.appLogoUrl}>
                        <Trash2 className="mr-2" />
                        Eliminar Logotipo
                    </Button>
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={onFileChange} 
                    className="hidden" 
                    accept="image/*"
                />
                </div>
            </div>
        </CardContent>
      </Card>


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
                <Input id="copyright" name="copyright" value={settings.copyright} onChange={handleInputChange} placeholder="© 2025 LealtApp. Todos los derechos reservados."/>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="facebookUrl">URL de Facebook</Label>
                  <Input id="facebookUrl" name="facebookUrl" value={settings.facebookUrl} onChange={handleInputChange} placeholder="https://facebook.com/..."/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="twitterUrl">URL de Twitter</Label>
                  <Input id="twitterUrl" name="twitterUrl" value={settings.twitterUrl} onChange={handleInputChange} placeholder="https://twitter.com/..."/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="instagramUrl">URL de Instagram</Label>
                  <Input id="instagramUrl" name="instagramUrl" value={settings.instagramUrl} onChange={handleInputChange} placeholder="https://instagram.com/..."/>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </main>
    {imageToCrop && (
        <ImageCropper 
            imageSrc={imageToCrop} 
            onCropComplete={onCropComplete} 
            onClose={() => setImageToCrop(null)}
        />
    )}
    </>
  );
}
