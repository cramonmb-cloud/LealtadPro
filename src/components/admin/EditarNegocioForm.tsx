
"use client";

import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Client } from "@/services/clientService";
import { updateClient } from "@/services/clientService";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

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
  });
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (client) {
      const { id: _, ...data } = client;
      setFormData(data);
    }
  }, [client]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUpdating(true);
    setError(null);
    try {
        await updateClient(client.id, formData);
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
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <CardContent className="grid gap-6">
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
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
        <div className="grid gap-2">
          <Label htmlFor="logoUrl">URL del Logotipo</Label>
          <Input id="logoUrl" name="logoUrl" value={formData.logoUrl || ''} onChange={handleInputChange} placeholder="https://example.com/logo.png" />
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
        </div>
      </CardContent>
      <CardFooter className="justify-end">
        <Button type="submit" disabled={updating}>
          {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Actualizar Negocio
        </Button>
      </CardFooter>
    </form>
  );
}

    