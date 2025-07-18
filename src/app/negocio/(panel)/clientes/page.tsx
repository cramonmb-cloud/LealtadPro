
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, MoreHorizontal, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import type { Customer } from "@/services/customerService";
import { getAssignedCustomersByBusiness } from "@/services/customerService";

export default function ClientesPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const session = localStorage.getItem('business-session');
    if (session) {
      const client = JSON.parse(session);
      setBusinessId(client.id);
    } else {
      setLoading(false);
      toast({ variant: "destructive", title: "Error de Sesión", description: "No se pudo identificar el negocio." });
    }
  }, [toast]);

  useEffect(() => {
    if (!businessId) return;

    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const fetchedCustomers = await getAssignedCustomersByBusiness(businessId);
        setCustomers(fetchedCustomers);
      } catch (error) {
        console.error("Error fetching customers:", error);
        toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los clientes." });
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [businessId, toast]);

  const handleViewHistory = (customerId: string) => {
    // Placeholder for future implementation
    toast({ title: "Próximamente", description: "El historial detallado de visitas estará disponible pronto." });
  };

  return (
    <main className="flex-grow p-4 md:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Clientes del Programa de Lealtad</h2>
        <p className="text-muted-foreground">Consulta la lista de miembros que se han unido a tu programa.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Miembros Registrados</CardTitle>
          <CardDescription>
            Estos son los clientes que han activado una tarjeta de fidelidad.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre Completo</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Puntos Actuales</TableHead>
                <TableHead>Fecha de Registro</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                    <p>Cargando clientes...</p>
                  </TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    Aún no tienes clientes registrados en tu programa.
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.fullName}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell>{customer.points.toLocaleString()}</TableCell>
                    <TableCell>{customer.createdAt.toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewHistory(customer.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver Historial
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
