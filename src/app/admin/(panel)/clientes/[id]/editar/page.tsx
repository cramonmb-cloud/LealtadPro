
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Client } from "@/services/clientService";
import { getClient, updateClient } from "@/services/clientService";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";


export default function EditarClientePage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params as { id: string };
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<Omit<Client, 'id'>>({
      ownerName: '',
      businessName: '',
      address: '',
      phone: '',
      user: '',
      status: 'active',
      logoUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchClient = async () => {
        setLoading(true);
        try {
            const clientData = await getClient(id);
            if (clientData) {
                // Exclude id from the form data
                const { id: _, ...data } = clientData;
                setFormData(data);
            } else {
                toast({ variant: 'destructive', title: 'Error', description: 'Negocio no encontrado.' });
                router.push('/admin/clientes');
            }
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar los datos del negocio.");
        } finally {
            setLoading(false);
        }
    };
    fetchClient();
  }, [id, router, toast]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setUpdating(true);
    setError(null);
    try {
        await updateClient(id, formData);
        toast({ title: "Negocio Actualizado", description: "Los datos se guardaron correctamente."});
        router.push("/admin/clientes");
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

  if (loading) {
    return <main className="flex-grow p-4 md:p-8 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /> Cargando...</main>;
  }


  return (
    <main className="flex-grow p-4 md:p-8">
       <div className="mb-6">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/clientes">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la lista
          </Link>
        </Button>
      </div>

      <div className="flex justify-center">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>Editar Negocio: {formData.businessName}</CardTitle>
            <CardDescription>
              Actualiza los datos del negocio en la plataforma.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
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
        </Card>
      </div>
    </main>
  );
}
