
"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UploadCloud } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { addClient } from "@/services/clientService";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageCropper } from "./ImageCropper";
import { uploadBusinessLogo } from "@/services/storageService";
import imageCompression from "browser-image-compression";

interface RegistrarNegocioFormProps {
  onSuccess: () => void;
}

export function RegistrarNegocioForm({ onSuccess }: RegistrarNegocioFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [croppedLogo, setCroppedLogo] = useState<Blob | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    if (data.password !== data.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      setLoading(false);
      return;
    }

    try {
      let logoUrl = '';
      if (croppedLogo) {
          // A temporary ID for storage path, will be replaced by actual doc ID logic if needed
          const tempId = `temp_${Date.now()}`;
          logoUrl = await uploadBusinessLogo(tempId, croppedLogo);
      }

      await addClient({
        ownerName: data.ownerName as string,
        businessName: data.businessName as string,
        address: data.address as string,
        phone: data.phone as string,
        user: data.user as string,
        password: data.password as string,
        logoUrl: logoUrl,
        status: 'active',
        cardGenerationLimit: Number(data.cardGenerationLimit) || 100,
      });
      
      toast({
        title: "Negocio Creado",
        description: `El negocio ${data.businessName} ha sido registrado exitosamente.`,
      });
      
      onSuccess();

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Error al registrar",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
       const options = {
          maxSizeMB: 2,
          maxWidthOrHeight: 1024,
          useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
      setImageToCrop(URL.createObjectURL(compressedFile));
    }
  };

  const onCropComplete = (croppedImageBlob: Blob) => {
      setCroppedLogo(croppedImageBlob);
      setLogoPreview(URL.createObjectURL(croppedImageBlob));
      setImageToCrop(null); // Close the cropper
  };

  return (
    <>
      <form ref={formRef} onSubmit={handleSubmit} className="mt-4">
        <CardContent className="grid gap-6">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
           <div className="grid gap-2">
            <Label>Logotipo del Negocio</Label>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={logoPreview || undefined} alt="Logo Preview" />
                <AvatarFallback>
                  <UploadCloud />
                </AvatarFallback>
              </Avatar>
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={loading}>
                <UploadCloud className="mr-2" />
                Subir Logotipo
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={onFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>
            {logoPreview && <p className="text-xs text-muted-foreground">Previsualización del logo. Haz clic en "Guardar Negocio" para confirmar.</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="ownerName">Nombre del Dueño</Label>
              <Input id="ownerName" name="ownerName" placeholder="Ej: Juan Pérez" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="businessName">Nombre del Negocio</Label>
              <Input id="businessName" name="businessName" placeholder="Ej: Cafetería El Sol" required />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Domicilio del negocio</Label>
            <Input id="address" name="address" placeholder="Ej: Av. Siempre Viva 123" required />
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="phone">Teléfono del Negocio</Label>
              <Input id="phone" name="phone" type="tel" placeholder="Ej: 555-123-4567" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user">Usuario</Label>
              <Input id="user" name="user" placeholder="Ej: cafe_sol" required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" required />
            </div>
          </div>
           <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="cardGenerationLimit">Límite de Tarjetas</Label>
              <Input id="cardGenerationLimit" name="cardGenerationLimit" type="number" min="0" defaultValue="100" required />
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-end pt-6">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Negocio
          </Button>
        </CardFooter>
      </form>
       {imageToCrop && (
          <ImageCropper 
              imageSrc={imageToCrop}
              aspectRatio={1}
              onCropComplete={onCropComplete} 
              onClose={() => setImageToCrop(null)}
          />
      )}
    </>
  );
}
