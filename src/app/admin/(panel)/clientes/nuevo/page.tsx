
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NuevoClientePage() {
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Here you would typically handle form submission,
    // e.g., send data to your backend.
    console.log("Form submitted");
    // For this prototype, we'll just navigate back to the list.
    router.push("/admin/clientes");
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
            <CardTitle>Registrar Nuevo Cliente</CardTitle>
            <CardDescription>
              Completa los datos para dar de alta un nuevo negocio en la plataforma.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="grid gap-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="owner-name">Nombre del Dueño</Label>
                  <Input id="owner-name" placeholder="Ej: Juan Pérez" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="business-name">Nombre del Negocio</Label>
                  <Input id="business-name" placeholder="Ej: Cafetería El Sol" required />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Domicilio del negocio</Label>
                <Input id="address" placeholder="Ej: Av. Siempre Viva 123" required />
              </div>
               <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="phone">Teléfono del Negocio</Label>
                  <Input id="phone" type="tel" placeholder="Ej: 555-123-4567" required />
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="user">Usuario</Label>
                  <Input id="user" placeholder="Ej: cafe_sol" required />
                </div>
              </div>
               <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input id="password" type="password" required />
                </div>
              </div>

            </CardContent>
            <CardFooter className="justify-end">
              <Button type="submit">Guardar Cliente</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
