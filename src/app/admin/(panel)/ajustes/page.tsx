
"use client";

import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2, UploadCloud, Shield, Trash2, Info, Image as ImageIcon, FileText, AppWindow } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState, useRef } from "react";
import type { GeneralSettings } from "@/services/settingsService";
import { getGeneralSettings, saveGeneralSettings } from "@/services/settingsService";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageCropper } from "@/components/admin/ImageCropper";
import { 
  uploadAppLogo, deleteAppLogo, 
  uploadClientLoginBanner, deleteClientLoginBanner, 
  uploadBusinessLoginBanner, deleteBusinessLoginBanner,
  uploadPwaIcon, deletePwaIcon
} from "@/services/storageService";
import imageCompression from "browser-image-compression";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";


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
    appName: 'Lealtad Pro',
    appLogoUrl: '',
    copyright: '',
    facebookUrl: '',
    twitterUrl: '',
    instagramUrl: '',
    clientBannerType: 'none',
    clientBannerText: '',
    clientBannerImageUrl: '',
    clientBannerLinkUrl: '',
    businessBannerType: 'none',
    businessBannerText: '',
    businessBannerImageUrl: '',
    businessBannerLinkUrl: '',
    pwaIcon192Url: '',
    pwaIcon512Url: '',
    imgbbApiKey: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [imageToCrop, setImageToCrop] = useState<{ src: string, aspect: number, onComplete: (blob: Blob) => void } | null>(null);

  // Logo state
  const [croppedLogo, setCroppedLogo] = useState<Blob | null>(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Client Banner state
  const [croppedClientBanner, setCroppedClientBanner] = useState<Blob | null>(null);
  const [clientBannerRemoved, setClientBannerRemoved] = useState(false);
  const clientBannerInputRef = useRef<HTMLInputElement>(null);
  
  // Business Banner state
  const [croppedBusinessBanner, setCroppedBusinessBanner] = useState<Blob | null>(null);
  const [businessBannerRemoved, setBusinessBannerRemoved] = useState(false);
  const businessBannerInputRef = useRef<HTMLInputElement>(null);

  // PWA Icons state
  const [croppedPwaIcon192, setCroppedPwaIcon192] = useState<Blob | null>(null);
  const [pwaIcon192Removed, setPwaIcon192Removed] = useState(false);
  const pwaIcon192InputRef = useRef<HTMLInputElement>(null);
  const [croppedPwaIcon512, setCroppedPwaIcon512] = useState<Blob | null>(null);
  const [pwaIcon512Removed, setPwaIcon512Removed] = useState(false);
  const pwaIcon512InputRef = useRef<HTMLInputElement>(null);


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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };
  
  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const compressedFile = await imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: 512 });
      setImageToCrop({ 
        src: URL.createObjectURL(compressedFile), 
        aspect: 1, 
        onComplete: (blob) => {
          setCroppedLogo(blob);
          setSettings(prev => ({ ...prev, appLogoUrl: URL.createObjectURL(blob) }));
          setLogoRemoved(false);
        }
      });
      e.target.value = '';
    }
  };
  
  const handlePwaIconFileChange = async (e: React.ChangeEvent<HTMLInputElement>, size: 192 | 512) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const compressedFile = await imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: size });
      setImageToCrop({ 
        src: URL.createObjectURL(compressedFile), 
        aspect: 1, 
        onComplete: (blob) => {
          if (size === 192) {
            setCroppedPwaIcon192(blob);
            setSettings(prev => ({ ...prev, pwaIcon192Url: URL.createObjectURL(blob) }));
            setPwaIcon192Removed(false);
          } else {
            setCroppedPwaIcon512(blob);
            setSettings(prev => ({ ...prev, pwaIcon512Url: URL.createObjectURL(blob) }));
            setPwaIcon512Removed(false);
          }
        }
      });
      e.target.value = '';
    }
  };


  const handleBannerFileChange = async (e: React.ChangeEvent<HTMLInputElement>, bannerType: 'client' | 'business') => {
    if (e.target.files && e.target.files.length > 0) {
        const file = e.target.files[0];
        const compressedFile = await imageCompression(file, { maxSizeMB: 2, maxWidthOrHeight: 1200 });
        setImageToCrop({
            src: URL.createObjectURL(compressedFile),
            aspect: 16 / 6,
            onComplete: (blob) => {
                if (bannerType === 'client') {
                    setCroppedClientBanner(blob);
                    setSettings(prev => ({ ...prev, clientBannerImageUrl: URL.createObjectURL(blob) }));
                    setClientBannerRemoved(false);
                } else {
                    setCroppedBusinessBanner(blob);
                    setSettings(prev => ({ ...prev, businessBannerImageUrl: URL.createObjectURL(blob) }));
                    setBusinessBannerRemoved(false);
                }
            }
        });
        e.target.value = '';
    }
  };

  
  const handleRemoveLogo = () => {
    setSettings(prev => ({ ...prev, appLogoUrl: '' }));
    setCroppedLogo(null);
    setLogoRemoved(true);
  };

  const handleRemovePwaIcon = (size: 192 | 512) => {
    if (size === 192) {
      setSettings(prev => ({ ...prev, pwaIcon192Url: '' }));
      setCroppedPwaIcon192(null);
      setPwaIcon192Removed(true);
    } else {
      setSettings(prev => ({ ...prev, pwaIcon512Url: '' }));
      setCroppedPwaIcon512(null);
      setPwaIcon512Removed(true);
    }
  };
  
  const handleRemoveBannerImage = (bannerType: 'client' | 'business') => {
      if (bannerType === 'client') {
        setSettings(prev => ({ ...prev, clientBannerImageUrl: '' }));
        setCroppedClientBanner(null);
        setClientBannerRemoved(true);
      } else {
        setSettings(prev => ({ ...prev, businessBannerImageUrl: '' }));
        setCroppedBusinessBanner(null);
        setBusinessBannerRemoved(true);
      }
  };


  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      let finalSettings = { ...settings };

      // Logo
      if (croppedLogo) {
        finalSettings.appLogoUrl = await uploadAppLogo(croppedLogo);
      } else if (logoRemoved) {
        await deleteAppLogo();
        finalSettings.appLogoUrl = '';
      }
      
      // Client Banner
      if (croppedClientBanner) {
        finalSettings.clientBannerImageUrl = await uploadClientLoginBanner(croppedClientBanner);
      } else if (clientBannerRemoved) {
        await deleteClientLoginBanner();
        finalSettings.clientBannerImageUrl = '';
      }
      
      // Business Banner
      if (croppedBusinessBanner) {
        finalSettings.businessBannerImageUrl = await uploadBusinessLoginBanner(croppedBusinessBanner);
      } else if (businessBannerRemoved) {
        await deleteBusinessLoginBanner();
        finalSettings.businessBannerImageUrl = '';
      }

      // PWA Icons
      if (croppedPwaIcon192) {
        finalSettings.pwaIcon192Url = await uploadPwaIcon(192, croppedPwaIcon192);
      } else if (pwaIcon192Removed) {
        await deletePwaIcon(192);
        finalSettings.pwaIcon192Url = '';
      }
      if (croppedPwaIcon512) {
        finalSettings.pwaIcon512Url = await uploadPwaIcon(512, croppedPwaIcon512);
      } else if (pwaIcon512Removed) {
        await deletePwaIcon(512);
        finalSettings.pwaIcon512Url = '';
      }

      await saveGeneralSettings(finalSettings);
      setSettings(finalSettings);
      
      toast({
        title: "Ajustes Guardados",
        description: "Los ajustes de la aplicación se han actualizado correctamente.",
      });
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
      setClientBannerRemoved(false);
      setBusinessBannerRemoved(false);
      setCroppedLogo(null);
      setCroppedClientBanner(null);
      setCroppedBusinessBanner(null);
      setCroppedPwaIcon192(null);
      setPwaIcon192Removed(false);
      setCroppedPwaIcon512(null);
      setPwaIcon512Removed(false);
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
      
      <Accordion type="multiple" className="w-full space-y-4">
        <AccordionItem value="identity" asChild>
          <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                <CardTitle>Identidad de la Aplicación</CardTitle>
                <CardDescription>
                  Configura el nombre y el logotipo que se mostrarán en toda la aplicación.
                </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-6 pt-6">
                <div className="grid gap-2">
                    <Label htmlFor="appName">Nombre de la Aplicación</Label>
                    <Input id="appName" name="appName" value={settings.appName} onChange={handleInputChange} placeholder="Lealtad Pro"/>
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
                        <Button type="button" variant="outline" onClick={() => logoInputRef.current?.click()} disabled={saving}>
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
                        ref={logoInputRef} 
                        onChange={handleLogoFileChange} 
                        className="hidden" 
                        accept="image/*"
                    />
                    </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
        
        <AccordionItem value="client-banner" asChild>
           <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                  <CardTitle>Banner de Acceso (Clientes)</CardTitle>
                  <CardDescription>
                      Configura un banner para la página de inicio de sesión de los clientes.
                  </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-6 pt-6">
                  <RadioGroup 
                      name="clientBannerType"
                      value={settings.clientBannerType} 
                      onValueChange={(value) => setSettings(prev => ({...prev, clientBannerType: value as any}))}
                      className="flex flex-col sm:flex-row gap-4"
                  >
                      <Label htmlFor="client-banner-none" className="border rounded-md p-4 flex items-center gap-3 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                          <RadioGroupItem value="none" id="client-banner-none" />
                          Ninguno
                      </Label>
                       <Label htmlFor="client-banner-text" className="border rounded-md p-4 flex items-center gap-3 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                          <RadioGroupItem value="text" id="client-banner-text" />
                          <FileText className="h-4 w-4"/>
                          Texto / HTML
                      </Label>
                       <Label htmlFor="client-banner-image" className="border rounded-md p-4 flex items-center gap-3 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                          <RadioGroupItem value="image" id="client-banner-image" />
                          <ImageIcon className="h-4 w-4"/>
                          Imagen
                      </Label>
                  </RadioGroup>

                  {settings.clientBannerType === 'text' && (
                      <div className="space-y-2 animate-in fade-in">
                          <Label htmlFor="clientBannerText">Contenido del Banner (puede ser HTML)</Label>
                          <Textarea id="clientBannerText" name="clientBannerText" value={settings.clientBannerText} onChange={handleInputChange} rows={5} placeholder="<h3 class='text-lg font-bold'>¡Promoción Especial!</h3><p>Usa el código PROMO10 para un 10% de descuento.</p>"/>
                           <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                              Puedes usar etiquetas HTML y clases de Tailwind CSS para dar estilo al contenido.
                            </AlertDescription>
                          </Alert>
                      </div>
                  )}

                  {settings.clientBannerType === 'image' && (
                      <div className="space-y-4 animate-in fade-in">
                          <div className="grid gap-2">
                              <Label>Imagen del Banner</Label>
                              <div className="flex items-center gap-4">
                                  <div className="w-48 h-auto aspect-[16/6] border rounded-md flex items-center justify-center bg-muted overflow-hidden">
                                      {settings.clientBannerImageUrl ? (
                                          <img src={settings.clientBannerImageUrl} alt="Banner Preview" className="object-cover w-full h-full" />
                                      ) : (
                                          <ImageIcon className="h-8 w-8 text-muted-foreground" />
                                      )}
                                  </div>
                                   <div className="flex flex-col gap-2">
                                      <Button type="button" variant="outline" onClick={() => clientBannerInputRef.current?.click()} disabled={saving}>
                                          <UploadCloud className="mr-2" />
                                          Subir Imagen
                                      </Button>
                                      <Button type="button" variant="destructive" onClick={() => handleRemoveBannerImage('client')} disabled={saving || !settings.clientBannerImageUrl}>
                                          <Trash2 className="mr-2" />
                                          Eliminar Imagen
                                      </Button>
                                  </div>
                                   <input 
                                      type="file" 
                                      ref={clientBannerInputRef} 
                                      onChange={(e) => handleBannerFileChange(e, 'client')} 
                                      className="hidden" 
                                      accept="image/*"
                                  />
                              </div>
                          </div>
                      </div>
                  )}
                  
                  {(settings.clientBannerType === 'text' || settings.clientBannerType === 'image') && (
                      <div className="space-y-2 animate-in fade-in">
                          <Label htmlFor="clientBannerLinkUrl">URL de Enlace (Opcional)</Label>
                          <Input id="clientBannerLinkUrl" name="clientBannerLinkUrl" value={settings.clientBannerLinkUrl} onChange={handleInputChange} placeholder="https://ejemplo.com/promocion"/>
                      </div>
                  )}
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
        
        <AccordionItem value="business-banner" asChild>
           <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                  <CardTitle>Banner de Acceso (Negocios)</CardTitle>
                  <CardDescription>
                      Configura un banner para la página de inicio de sesión de los negocios.
                  </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-6 pt-6">
                  <RadioGroup 
                      name="businessBannerType"
                      value={settings.businessBannerType} 
                      onValueChange={(value) => setSettings(prev => ({...prev, businessBannerType: value as any}))}
                      className="flex flex-col sm:flex-row gap-4"
                  >
                      <Label htmlFor="business-banner-none" className="border rounded-md p-4 flex items-center gap-3 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                          <RadioGroupItem value="none" id="business-banner-none" />
                          Ninguno
                      </Label>
                       <Label htmlFor="business-banner-text" className="border rounded-md p-4 flex items-center gap-3 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                          <RadioGroupItem value="text" id="business-banner-text" />
                          <FileText className="h-4 w-4"/>
                          Texto / HTML
                      </Label>
                       <Label htmlFor="business-banner-image" className="border rounded-md p-4 flex items-center gap-3 cursor-pointer has-[input:checked]:ring-2 has-[input:checked]:ring-primary">
                          <RadioGroupItem value="image" id="business-banner-image" />
                          <ImageIcon className="h-4 w-4"/>
                          Imagen
                      </Label>
                  </RadioGroup>

                  {settings.businessBannerType === 'text' && (
                      <div className="space-y-2 animate-in fade-in">
                          <Label htmlFor="businessBannerText">Contenido del Banner (puede ser HTML)</Label>
                          <Textarea id="businessBannerText" name="businessBannerText" value={settings.businessBannerText} onChange={handleInputChange} rows={5} placeholder="<h3 class='text-lg font-bold'>¡Noticias para Negocios!</h3><p>Ahora puedes configurar tarjetas de lealtad por visitas.</p>"/>
                           <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                              Puedes usar etiquetas HTML y clases de Tailwind CSS para dar estilo al contenido.
                            </AlertDescription>
                          </Alert>
                      </div>
                  )}

                  {settings.businessBannerType === 'image' && (
                      <div className="space-y-4 animate-in fade-in">
                          <div className="grid gap-2">
                              <Label>Imagen del Banner</Label>
                              <div className="flex items-center gap-4">
                                  <div className="w-48 h-auto aspect-[16/6] border rounded-md flex items-center justify-center bg-muted overflow-hidden">
                                      {settings.businessBannerImageUrl ? (
                                          <img src={settings.businessBannerImageUrl} alt="Banner Preview" className="object-cover w-full h-full" />
                                      ) : (
                                          <ImageIcon className="h-8 w-8 text-muted-foreground" />
                                      )}
                                  </div>
                                   <div className="flex flex-col gap-2">
                                      <Button type="button" variant="outline" onClick={() => businessBannerInputRef.current?.click()} disabled={saving}>
                                          <UploadCloud className="mr-2" />
                                          Subir Imagen
                                      </Button>
                                      <Button type="button" variant="destructive" onClick={() => handleRemoveBannerImage('business')} disabled={saving || !settings.businessBannerImageUrl}>
                                          <Trash2 className="mr-2" />
                                          Eliminar Imagen
                                      </Button>
                                  </div>
                                   <input 
                                      type="file" 
                                      ref={businessBannerInputRef} 
                                      onChange={(e) => handleBannerFileChange(e, 'business')} 
                                      className="hidden" 
                                      accept="image/*"
                                  />
                              </div>
                          </div>
                      </div>
                  )}
                  
                  {(settings.businessBannerType === 'text' || settings.businessBannerType === 'image') && (
                      <div className="space-y-2 animate-in fade-in">
                          <Label htmlFor="businessBannerLinkUrl">URL de Enlace (Opcional)</Label>
                          <Input id="businessBannerLinkUrl" name="businessBannerLinkUrl" value={settings.businessBannerLinkUrl} onChange={handleInputChange} placeholder="https://ejemplo.com/novedades"/>
                      </div>
                  )}
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>
        
        <AccordionItem value="pwa" asChild>
          <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                <CardTitle>Ajustes de PWA (App Instalable)</CardTitle>
                <CardDescription>
                  Configura los iconos para que los usuarios instalen la app en sus dispositivos.
                </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="space-y-6 pt-6">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Estos iconos son necesarios para que la aplicación se pueda "instalar" en la pantalla de inicio de los teléfonos. Asegúrate de que sean de buena calidad y formato PNG.
                  </AlertDescription>
                </Alert>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="grid gap-2">
                    <Label>Icono 192x192</Label>
                    <div className="flex items-center gap-4">
                      <Avatar className="h-16 w-16 rounded-md">
                        <AvatarImage src={settings.pwaIcon192Url} alt="PWA Icon 192x192" />
                        <AvatarFallback className="rounded-md"><AppWindow /></AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col gap-2">
                        <Button type="button" variant="outline" onClick={() => pwaIcon192InputRef.current?.click()} disabled={saving}>
                          <UploadCloud className="mr-2" /> Subir Icono
                        </Button>
                        <Button type="button" variant="destructive" onClick={() => handleRemovePwaIcon(192)} disabled={saving || !settings.pwaIcon192Url}>
                          <Trash2 className="mr-2" /> Eliminar
                        </Button>
                      </div>
                      <input type="file" ref={pwaIcon192InputRef} onChange={(e) => handlePwaIconFileChange(e, 192)} className="hidden" accept="image/png" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Icono 512x512</Label>
                    <div className="flex items-center gap-4">
                      <Avatar className="h-16 w-16 rounded-md">
                        <AvatarImage src={settings.pwaIcon512Url} alt="PWA Icon 512x512" />
                        <AvatarFallback className="rounded-md"><AppWindow /></AvatarFallback>
                      </Avatar>
                       <div className="flex flex-col gap-2">
                        <Button type="button" variant="outline" onClick={() => pwaIcon512InputRef.current?.click()} disabled={saving}>
                          <UploadCloud className="mr-2" /> Subir Icono
                        </Button>
                        <Button type="button" variant="destructive" onClick={() => handleRemovePwaIcon(512)} disabled={saving || !settings.pwaIcon512Url}>
                          <Trash2 className="mr-2" /> Eliminar
                        </Button>
                      </div>
                      <input type="file" ref={pwaIcon512InputRef} onChange={(e) => handlePwaIconFileChange(e, 512)} className="hidden" accept="image/png" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="apis" asChild>
          <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                <CardTitle>Configuración de APIs (ImgBB)</CardTitle>
                <CardDescription>
                  Configura la clave de API externa de ImgBB para almacenar las imágenes del sistema.
                </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="grid gap-6 pt-6">
                <div className="grid gap-2">
                  <Label htmlFor="imgbbApiKey">API Key de ImgBB</Label>
                  <Input 
                    id="imgbbApiKey" 
                    name="imgbbApiKey" 
                    type="password" 
                    value={settings.imgbbApiKey} 
                    onChange={handleInputChange} 
                    placeholder="Ingresa tu API Key de ImgBB (ej. a1b2c3d4...)"
                  />
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Si dejas este campo vacío, la aplicación utilizará automáticamente <strong>Firebase Storage</strong> para almacenar las imágenes de forma predeterminada.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="footer" asChild>
          <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                <CardTitle>Ajustes del Pie de Página</CardTitle>
                <CardDescription>
                  Configura los enlaces de redes sociales y el texto de copyright.
                </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="grid gap-6 pt-6">
                {loading ? (
                  <div className="flex items-center justify-center h-24">
                    <Loader2 className="h-6 w-6 animate-spin" /> Cargando...
                  </div>
                ) : (
                  <>
                    <div className="grid gap-2">
                      <Label htmlFor="copyright">Texto de Copyright</Label>
                      <Input id="copyright" name="copyright" value={settings.copyright} onChange={handleInputChange} placeholder="© 2025 Lealtad Pro. Todos los derechos reservados."/>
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
            </AccordionContent>
          </Card>
        </AccordionItem>

        <AccordionItem value="theme" asChild>
          <Card>
            <AccordionTrigger>
              <CardHeader className="text-left p-0">
                <CardTitle>Tema de Color</CardTitle>
                <CardDescription>
                  Selecciona la paleta de colores que se aplicará a toda la aplicación.
                </CardDescription>
              </CardHeader>
            </AccordionTrigger>
            <AccordionContent>
              <CardContent className="pt-6">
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
            </AccordionContent>
          </Card>
        </AccordionItem>

      </Accordion>
    </main>
    {imageToCrop && (
        <ImageCropper 
            imageSrc={imageToCrop.src} 
            aspectRatio={imageToCrop.aspect}
            onCropComplete={(blob) => {
              imageToCrop.onComplete(blob);
              setImageToCrop(null);
            }} 
            onClose={() => setImageToCrop(null)}
        />
    )}
    </>
  );
}
