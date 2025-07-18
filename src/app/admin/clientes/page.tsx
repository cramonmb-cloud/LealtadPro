
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, MoreHorizontal, Building, Loader2 } from "lucide-react";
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
import type { Client } from "@/services/clientService";
import { getClients, updateClientStatus, deleteClient } from "@/services/clientService";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


export default function AdminClientesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const clientsData = await getClients();
        setClients(clientsData);
      } catch (error) {
        console.error("Error fetching clients: ", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los negocios.",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, [toast]);
  
  const handleViewPanel = (client: Client) => {
    // Store the client session in localStorage to "impersonate" them
    localStorage.setItem('business-session', JSON.stringify(client));
    // Redirect to the business dashboard
    router.push('/negocio/dashboard');
  };

  const handleToggleStatus = async (client: Client) => {
    const newStatus = client.status === 'active' ? 'inactive' : 'active';
    try {
      await updateClientStatus(client.id, newStatus);
      setClients(clients.map(c => (c.id === client.id ? { ...c, status: newStatus } : c)));
      toast({
          title: "Estado actualizado",
          description: `El negocio ${client.businessName} ahora está ${newStatus === 'active' ? 'activo' : 'inactivo'}.`,
      });
    } catch (error) {
        console.error("Error updating client status: ", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudo actualizar el estado del negocio.",
        });
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!clientToDelete) return;

    try {
        await deleteClient(clientToDelete.id);
        setClients(clients.filter(client => client.id !== clientToDelete.id));
        toast({
            variant: "destructive",
            title: "Negocio Eliminado",
            description: `El negocio ${clientToDelete.businessName} ha sido eliminado.`,
        });
    } catch (error) {
         console.error("Error deleting client: ", error);
         toast({
            variant: "destructive",
            title: "Error",
            description: "No se pudo eliminar el negocio.",
        });
    } finally {
        setClientToDelete(null);
    }
  };


  return (
    <main className="flex-grow p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Administración de Negocios</h2>
          <p className="text-muted-foreground">Gestiona los negocios que utilizan la plataforma.</p>
        </div>
        <Button asChild>
          <Link href="/admin/clientes/nuevo">
            <PlusCircle className="mr-2 h-4 w-4" />
            Registrar Nuevo Negocio
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Negocios Registrados</CardTitle>
          <CardDescription>
            Lista de todos los negocios administradores en el sistema.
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
              {loading ? (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                        <p>Cargando negocios...</p>
                    </TableCell>
                </TableRow>
              ) : clients.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">
                        No hay negocios registrados.
                    </TableCell>
                </TableRow>
              ) : (
                clients.map((client) => (
                    <TableRow key={client.id}>
                    <TableCell className="font-medium flex items-center gap-3">
                        <Avatar>
                            {client.logoUrl ? (
                                <AvatarImage src={client.logoUrl} alt={client.businessName} />
                            ) : (
                                <AvatarFallback><Building className="h-4 w-4"/></AvatarFallback>
                            )}
                        </Avatar>
                        {client.businessName}
                    </TableCell>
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
                            <DropdownMenuItem onClick={() => handleViewPanel(client)}>Ver Panel</DropdownMenuItem>
                            <DropdownMenuItem asChild>
                            <Link href={`/admin/clientes/${client.id}/editar`}>Editar</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleStatus(client)}>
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
                ))
              )}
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
                Esta acción no se puede deshacer. Esto eliminará permanentemente al negocio 
                <span className="font-bold"> {clientToDelete?.businessName}</span> y borrará todos sus datos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteConfirmed}>
                Sí, eliminar negocio
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
