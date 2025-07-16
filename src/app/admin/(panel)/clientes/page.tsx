
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, MoreHorizontal, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";


// Mock data for client administrators
const initialClientAdmins = [
  { id: "1", ownerName: "Juan Perez", businessName: "Cafetería El Sol", phone: "555-1234", status: "active" },
  { id: "2", ownerName: "Maria Garcia", businessName: "Gimnasio Fuerte", phone: "555-5678", status: "active" },
  { id: "3", ownerName: "Carlos Lopez", businessName: "Librería El Saber", phone: "555-9012", status: "inactive" },
];

type ClientAdmin = typeof initialClientAdmins[0];

export default function AdminClientesPage() {
  const [clients, setClients] = useState(initialClientAdmins);
  const [clientToDelete, setClientToDelete] = useState<ClientAdmin | null>(null);
  const { toast } = useToast();

  const handleToggleStatus = (clientId: string) => {
    setClients(clients.map(client =>
      client.id === clientId
        ? { ...client, status: client.status === 'active' ? 'inactive' : 'active' }
        : client
    ));
    toast({
        title: "Estado actualizado",
        description: "El estado del cliente ha sido cambiado exitosamente.",
    });
  };

  const handleDeleteClient = (clientId: string) => {
    setClients(clients.filter(client => client.id !== clientId));
    setClientToDelete(null); // Close the dialog
    toast({
        variant: "destructive",
        title: "Cliente Eliminado",
        description: "El cliente ha sido eliminado permanentemente.",
    });
  };


  return (
    <main className="flex-grow p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Administración de Clientes</h2>
          <p className="text-muted-foreground">Gestiona los negocios que utilizan la plataforma.</p>
        </div>
        <Button asChild>
          <Link href="/admin/clientes/nuevo">
            <PlusCircle className="mr-2 h-4 w-4" />
            Registrar Nuevo Cliente
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Clientes Registrados</CardTitle>
          <CardDescription>
            Lista de todos los clientes administradores en el sistema.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Negocio</TableHead>
                <TableHead>Dueño</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.businessName}</TableCell>
                  <TableCell>{client.ownerName}</TableCell>
                  <TableCell>{client.phone}</TableCell>
                  <TableCell>
                    <Badge variant={client.status === 'active' ? 'default' : 'secondary'}>
                      {client.status === 'active' ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menú</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Ver Panel</DropdownMenuItem>
                        <DropdownMenuItem asChild>
                           <Link href={`/admin/clientes/${client.id}/editar`}>Editar</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleStatus(client.id)}>
                            {client.status === 'active' ? 'Desactivar' : 'Activar'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600 focus:text-red-500" onClick={() => setClientToDelete(client)}>
                            Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!clientToDelete} onOpenChange={() => setClientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
            <AlertDialogDescription>
                Esta acción no se puede deshacer. Esto eliminará permanentemente al cliente 
                <span className="font-bold"> {clientToDelete?.businessName}</span> y borrará todos sus datos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-destructive hover:bg-destructive/90"
              onClick={() => handleDeleteClient(clientToDelete!.id)}>
                Sí, eliminar cliente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

