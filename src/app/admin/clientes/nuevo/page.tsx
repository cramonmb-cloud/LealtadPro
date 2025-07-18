
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { addClient } from "@/services/clientService";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";


export default function NuevoClientePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // Basic validation
    if (data.password !== data.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      setLoading(false);
      return;
    }

    try {
      await addClient({
        ownerName: data.ownerName as string,
        businessName: data.businessName as string,
        address: data.address as string,
        phone: data.phone as string,
        user: data.user as string,
        password: data.password as string,
        logoUrl: data.logoUrl as string,
        // Default status for new clients
        status: 'active',
      });
      
      toast({
        title: "Negocio Creado",
        description: `El negocio ${data.businessName} ha sido registrado exitosamente.`,
      });
      
      router.push("/admin/clientes");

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
            <CardTitle>Registrar Nuevo Negocio</CardTitle>
            <CardDescription>
              Completa los datos para dar de alta un nuevo negocio en la plataforma.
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
               <div className="grid gap-2">
                <Label htmlFor="logoUrl">URL del Logotipo</Label>
                <Input id="logoUrl" name="logoUrl" placeholder="https://ejemplo.com/logo.png" />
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

            </CardContent>
            <CardFooter className="justify-end">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Negocio
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
