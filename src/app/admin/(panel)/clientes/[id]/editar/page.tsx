
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

// Mock data for client administrators - in a real app, you'd fetch this
const clientAdmins = [
  { id: "1", ownerName: "Juan Perez", businessName: "Cafetería El Sol", phone: "555-1234", address: "Av. Siempre Viva 123", user: "cafe_sol" },
  { id: "2", ownerName: "Maria Garcia", businessName: "Gimnasio Fuerte", phone: "555-5678", address: "Calle Falsa 456", user: "gym_fuerte" },
  { id: "3", ownerName: "Carlos Lopez", businessName: "Librería El Saber", phone: "555-9012", address: "Blvd. de los Sueños 789", user: "lib_saber" },
];

interface ClientData {
  ownerName: string;
  businessName: string;
  address: string;
  phone: string;
  user: string;
}

export default function EditarClientePage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  
  const [formData, setFormData] = useState<ClientData | null>(null);

  useEffect(() => {
    // Find the client to edit from our mock data
    const clientToEdit = clientAdmins.find(client => client.id === id);
    if (clientToEdit) {
      setFormData(clientToEdit);
    } else {
      // Handle case where client is not found, maybe redirect
      router.push('/admin/clientes');
    }
  }, [id, router]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log("Form submitted with updated data:", formData);
    // For this prototype, we'll just navigate back to the list.
    router.push("/admin/clientes");
  };
  
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = event.target;
    if (formData) {
        setFormData({ ...formData, [id]: value });
    }
  };

  if (!formData) {
    // You can show a loading spinner here
    return <main className="flex-grow p-4 md:p-8">Cargando...</main>;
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
            <CardTitle>Editar Cliente: {formData.businessName}</CardTitle>
            <CardDescription>
              Actualiza los datos del negocio en la plataforma.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="grid gap-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="ownerName">Nombre del Dueño</Label>
                  <Input id="ownerName" value={formData.ownerName} onChange={handleInputChange} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="businessName">Nombre del Negocio</Label>
                  <Input id="businessName" value={formData.businessName} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Domicilio del negocio</Label>
                <Input id="address" value={formData.address} onChange={handleInputChange} required />
              </div>
               <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="phone">Teléfono del Negocio</Label>
                  <Input id="phone" type="tel" value={formData.phone} onChange={handleInputChange} required />
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="user">Usuario</Label>
                  <Input id="user" value={formData.user} onChange={handleInputChange} required />
                </div>
              </div>
               <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="password">Nueva Contraseña (opcional)</Label>
                  <Input id="password" type="password" placeholder="Dejar en blanco para no cambiar" />
                </div>
              </div>

            </CardContent>
            <CardFooter className="justify-end">
              <Button type="submit">Actualizar Cliente</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}

