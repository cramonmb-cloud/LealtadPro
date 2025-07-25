
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, MoreHorizontal, Loader2, Edit, Trash2, Shield } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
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
import type { Admin } from "@/services/adminService";
import { getAdmins, deleteAdmin } from "@/services/adminService";
import { AdminForm } from "@/components/admin/AdminForm";

export default function AdministradoresPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminToDelete, setAdminToDelete] = useState<Admin | null>(null);
  const [adminToEdit, setAdminToEdit] = useState<Admin | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const adminsData = await getAdmins();
      setAdmins(adminsData);
    } catch (error) {
      console.error("Error fetching admins: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudieron cargar los administradores.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleOpenModal = (admin?: Admin) => {
    setAdminToEdit(admin || null);
    setIsModalOpen(true);
  };
  
  const handleSuccess = () => {
    setIsModalOpen(false);
    fetchAdmins();
  }

  const handleDeleteConfirmed = async () => {
    if (!adminToDelete) return;

    try {
      await deleteAdmin(adminToDelete.id);
      setAdmins(admins.filter(admin => admin.id !== adminToDelete.id));
      toast({
        variant: "destructive",
        title: "Administrador Eliminado",
        description: `El administrador ${adminToDelete.name} ha sido eliminado.`,
      });
    } catch (error) {
      console.error("Error deleting admin: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo eliminar el administrador.",
      });
    } finally {
      setAdminToDelete(null);
    }
  };

  return (
    <main className="flex-grow p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Gestión de Administradores</h2>
          <p className="text-muted-foreground">Administra quién puede acceder al panel de Super Administrador.</p>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Registrar Nuevo Administrador
        </Button>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Administradores Registrados</CardTitle>
            <CardDescription>Lista de usuarios con acceso de super administrador.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Nombre</TableHead>
                        <TableHead>Usuario</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                         <TableRow>
                            <TableCell colSpan={3} className="text-center h-24">
                                <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                            </TableCell>
                         </TableRow>
                    ) : admins.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                                No hay administradores registrados.
                            </TableCell>
                        </TableRow>
                    ) : (
                        admins.map((admin) => (
                            <TableRow key={admin.id}>
                                <TableCell className="font-medium flex items-center gap-2">
                                    <Shield className="h-5 w-5 text-primary" />
                                    {admin.name}
                                </TableCell>
                                <TableCell>{admin.user}</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleOpenModal(admin)}>
                                                <Edit className="mr-2 h-4 w-4" /> Editar
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="text-red-600 focus:text-red-500" onClick={() => setAdminToDelete(admin)}>
                                                <Trash2 className="mr-2 h-4 w-4" /> Eliminar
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

      <AlertDialog open={!!adminToDelete} onOpenChange={() => setAdminToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente al administrador 
              <span className="font-bold"> {adminToDelete?.name}</span>. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteConfirmed}>
                Sí, eliminar administrador
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{adminToEdit ? `Editar Administrador: ${adminToEdit.name}` : 'Registrar Nuevo Administrador'}</DialogTitle>
            <DialogDescription>
              {adminToEdit ? 'Actualiza los datos del administrador.' : 'Completa los datos para dar de alta un nuevo administrador.'}
            </DialogDescription>
          </DialogHeader>
          <AdminForm 
            admin={adminToEdit}
            onSuccess={handleSuccess}
          />
        </DialogContent>
      </Dialog>
    </main>
  );
}
