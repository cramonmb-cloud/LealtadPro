
"use client";

import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UploadCloud } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import type { Client } from "@/services/clientService";
import { updateClient } from "@/services/clientService";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImageCropper } from "./ImageCropper";
import { uploadBusinessLogo } from "@/services/storageService";
import imageCompression from "browser-image-compression";

interface EditarNegocioFormProps {
  client: Client;
  onSuccess: () => void;
}

export function EditarNegocioForm({ client, onSuccess }: EditarNegocioFormProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<Omit<Client, 'id'>>({
      ownerName: '',
      businessName: '',
      address: '',
      phone: '',
      user: '',
      status: 'active',
      logoUrl: '',
      password: '',
      cardGenerationLimit: 100,
  });
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [croppedLogo, setCroppedLogo] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (client) {
      const { id: _, ...data } = client;
      setFormData({
          ...data,
          cardGenerationLimit: data.cardGenerationLimit || 100
      });
    }
  }, [client]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUpdating(true);
    setError(null);
    try {
      let finalLogoUrl = formData.logoUrl;

      if (croppedLogo) {
        finalLogoUrl = await uploadBusinessLogo(client.id, croppedLogo);
      }

      const dataToUpdate = { ...formData, logoUrl: finalLogoUrl };

      await updateClient(client.id, dataToUpdate);
      toast({ title: "Negocio Actualizado", description: "Los datos se guardaron correctamente."});
      onSuccess();
    } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
        setError(errorMessage);
        toast({ variant: "destructive", title: "Error", description: errorMessage });
    } finally {
        setUpdating(false);
    }
  };
  
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = event.target;
    setFormData(prev => ({ 
        ...prev, 
        [name]: type === 'number' ? Number(value) : value 
    }));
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
      setFormData(prev => ({ ...prev, logoUrl: URL.createObjectURL(croppedImageBlob) }));
      setImageToCrop(null); // Close the cropper
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="mt-4">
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
                <AvatarImage src={formData.logoUrl} alt="Logo"/>
                <AvatarFallback>
                  {formData.businessName?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} disabled={updating}>
                <UploadCloud className="mr-2" />
                Cambiar Logotipo
              </Button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={onFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="ownerName">Nombre del Dueño</Label>
              <Input id="ownerName" name="ownerName" value={formData.ownerName} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="businessName">Nombre del Negocio</Label>
              <Input id="businessName" name="businessName" value={formData.businessName} onChange={handleInputChange} required />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="address">Domicilio del negocio</Label>
            <Input id="address" name="address" value={formData.address} onChange={handleInputChange} required />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="phone">Teléfono del Negocio</Label>
              <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user">Usuario</Label>
              <Input id="user" name="user" value={formData.user} onChange={handleInputChange} required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="password">Nueva Contraseña (opcional)</Label>
              <Input id="password" name="password" type="password" placeholder="Dejar en blanco para no cambiar" onChange={handleInputChange}/>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cardGenerationLimit">Límite de Tarjetas</Label>
              <Input id="cardGenerationLimit" name="cardGenerationLimit" type="number" min="0" value={formData.cardGenerationLimit} onChange={handleInputChange} required />
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" disabled={updating}>
            {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Actualizar Negocio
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
