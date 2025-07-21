
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, MoreHorizontal, AlertTriangle, Loader2, Building, User, Phone, Edit, CreditCard } from "lucide-react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { Client } from "@/services/clientService";
import { getClients, updateClientStatus, deleteClient } from "@/services/clientService";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { EditarNegocioForm } from "@/components/admin/EditarNegocioForm";
import { RegistrarNegocioForm } from "@/components/admin/RegistrarNegocioForm";
import { GestionarTarjetasView } from "@/components/admin/GestionarTarjetasView";


export default function AdminClientesPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [clientToManageCards, setClientToManageCards] = useState<Client | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isManageCardsModalOpen, setIsManageCardsModalOpen] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const fetchClients = async () => {
      setLoading(true);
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

  useEffect(() => {
    fetchClients();
  }, []);
  
  const handleViewPanel = (client: Client) => {
    localStorage.setItem('business-session', JSON.stringify(client));
    localStorage.setItem('admin-viewing', 'true');
    router.push('/negocio/dashboard');
  };

  const handleEdit = (client: Client) => {
    setClientToEdit(client);
    setIsEditModalOpen(true);
  }
  
  const handleManageCards = (client: Client) => {
    setClientToManageCards(client);
    setIsManageCardsModalOpen(true);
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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Administración de Negocios</h2>
          <p className="text-muted-foreground">Gestiona los negocios que utilizan la plataforma.</p>
        </div>
        <Button onClick={() => setIsNewModalOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Registrar Nuevo Negocio
        </Button>
      </div>

        {loading ? (
            <div className="flex flex-col items-center justify-center h-64">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Cargando negocios...</p>
            </div>
        ) : clients.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
                <Building className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">No hay negocios registrados</h3>
                <p className="text-muted-foreground">Haz clic en "Registrar Nuevo Negocio" para empezar.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {clients.map((client, index) => (
                    <Card key={client.id} className="group relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${index * 50}ms`}}>
                        <CardHeader className="items-center text-center p-6 bg-muted/30">
                           <Avatar className="h-20 w-20 mb-4 border-4 border-background shadow-md">
                                {client.logoUrl ? (
                                    <AvatarImage src={client.logoUrl} alt={client.businessName} />
                                ) : (
                                    <AvatarFallback className="bg-primary/10 text-primary">
                                        <Building className="h-8 w-8" />
                                    </AvatarFallback>
                                )}
                            </Avatar>
                            <div className="w-full">
                                <div className="flex justify-center items-center gap-2">
                                    <CardTitle className="text-xl">{client.businessName}</CardTitle>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0 opacity-50 group-hover:opacity-100 transition-opacity">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleViewPanel(client)}>Ver Panel</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleEdit(client)}>
                                              <Edit className="mr-2 h-4 w-4" /> Editar
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleManageCards(client)}>
                                                <CreditCard className="mr-2 h-4 w-4" /> Gestionar Tarjetas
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
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 pt-4 text-sm text-muted-foreground space-y-3">
                            <div className="flex items-center gap-3">
                                <User className="h-4 w-4 shrink-0" />
                                <span>{client.ownerName}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-4 w-4 shrink-0" />
                                <span>{client.phone}</span>
                            </div>
                        </CardContent>
                         <Badge variant={client.status === 'active' ? 'default' : 'secondary'} className={cn("absolute top-4 right-4 transition-all duration-300", client.status === 'active' && "bg-green-500 hover:bg-green-600")}>
                            {client.status === 'active' ? 'Activo' : 'Inactivo'}
                        </Badge>
                    </Card>
                ))}
            </div>
        )}

      <AlertDialog open={!!clientToDelete} onOpenChange={() => setClientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás absolutely seguro?</AlertDialogTitle>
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

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Negocio: {clientToEdit?.businessName}</DialogTitle>
            <DialogDescription>
              Actualiza los datos del negocio en la plataforma.
            </DialogDescription>
          </DialogHeader>
          {clientToEdit && (
            <EditarNegocioForm 
              client={clientToEdit}
              onSuccess={() => {
                setIsEditModalOpen(false);
                fetchClients();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Registrar Nuevo Negocio</DialogTitle>
            <DialogDescription>
              Completa los datos para dar de alta un nuevo negocio en la plataforma.
            </DialogDescription>
          </DialogHeader>
          <RegistrarNegocioForm 
            onSuccess={() => {
              setIsNewModalOpen(false);
              fetchClients();
            }}
          />
        </DialogContent>
      </Dialog>
      
      <Dialog open={isManageCardsModalOpen} onOpenChange={setIsManageCardsModalOpen}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
           <DialogHeader>
            <DialogTitle>Gestionar Tarjetas de: {clientToManageCards?.businessName}</DialogTitle>
            <DialogDescription>
              Visualiza y elimina las tarjetas de lealtad no asignadas de este negocio.
            </DialogDescription>
          </DialogHeader>
          {clientToManageCards && (
            <div className="flex-grow overflow-auto -mx-6 px-6">
                <GestionarTarjetasView business={clientToManageCards} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
