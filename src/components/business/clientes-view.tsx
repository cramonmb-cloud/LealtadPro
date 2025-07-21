
"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Eye, Calendar, Star, Search, User, Footprints, Gift, Edit, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { Customer, PointTransaction } from "@/services/customerService";
import { getAssignedCustomersByBusiness, getPointTransactionsForCustomer } from "@/services/customerService";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import EditarClienteForm from "./editar-cliente-form";
import RegistrarClienteForm from "./registrar-cliente-form";


const renderMovementDetails = (tx: PointTransaction) => {
    switch (tx.type) {
        case 'points':
            return (
                <div className="flex items-center gap-2 font-medium text-green-600">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span>+{tx.pointsAdded?.toLocaleString() || 0}</span>
                </div>
            );
        case 'visit':
            return (
                <div className="flex items-center gap-2 font-medium text-blue-600">
                    <Footprints className="h-4 w-4 text-primary/80" />
                    <span>+{tx.visitsAdded?.toLocaleString() || 0}</span>
                </div>
            );
        case 'redemption':
            return (
                 <div className="flex items-center gap-2 font-medium text-red-600">
                    <Gift className="h-4 w-4 text-destructive" />
                    <span>
                        -{(tx.pointsSpent || tx.visitsSpent)?.toLocaleString() || 0}
                    </span>
                </div>
            );
        default:
            return null;
    }
}

const renderMovementTitle = (tx: PointTransaction) => {
    switch (tx.type) {
        case 'points':
            return 'Puntos Acumulados';
        case 'visit':
            return 'Visita Registrada';
        case 'redemption':
            return `Canje: ${tx.rewardName || 'Recompensa'}`;
        default:
            return 'Movimiento';
    }
}


export default function ClientesView() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [history, setHistory] = useState<PointTransaction[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchCustomers = async (id: string) => {
      setLoading(true);
      try {
        const fetchedCustomers = await getAssignedCustomersByBusiness(id);
        setCustomers(fetchedCustomers);
      } catch (error) {
        console.error("Error fetching customers:", error);
        toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los clientes." });
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    const session = localStorage.getItem('business-session');
    if (session) {
      const client = JSON.parse(session);
      setBusinessId(client.id);
      fetchCustomers(client.id);
    } else {
      setLoading(false);
      toast({ variant: "destructive", title: "Error de Sesión", description: "No se pudo identificar el negocio." });
    }
  }, [toast]);

  const filteredCustomers = useMemo(() => {
    if (!searchTerm) {
      return customers;
    }
    return customers.filter(customer =>
      customer.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.loyaltyCardCode && customer.loyaltyCardCode.includes(searchTerm)) ||
      customer.phone.includes(searchTerm)
    );
  }, [customers, searchTerm]);

  const handleViewHistory = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsHistoryModalOpen(true);
    setLoadingHistory(true);
    try {
      const customerHistory = await getPointTransactionsForCustomer(customer.id);
      setHistory(customerHistory);
    } catch (error) {
      console.error("Error fetching history:", error);
      toast({ variant: "destructive", title: "Error", description: "No se pudo cargar el historial del cliente." });
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleEditCustomer = (customer: Customer) => {
      setSelectedCustomer(customer);
      setIsEditModalOpen(true);
  }

  const handleUpdateSuccess = () => {
    setIsEditModalOpen(false);
    if(businessId) {
        fetchCustomers(businessId);
    }
  }

  const handleNewCustomerSuccess = () => {
    setIsNewModalOpen(false);
    if(businessId) {
        fetchCustomers(businessId);
    }
  }

  return (
    <div className="space-y-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Clientes del Programa de Lealtad</h2>
        <p className="text-muted-foreground">Consulta la lista de miembros que se han unido a tu programa.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Clientes Registrados</CardTitle>
              <CardDescription>
                Estos son los clientes que han activado una tarjeta de fidelidad.
              </CardDescription>
            </div>
            <Button onClick={() => setIsNewModalOpen(true)}>
              <PlusCircle className="mr-2" />
              Registrar Nuevo Cliente
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    placeholder="Buscar por nombre, código o celular..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre Completo</TableHead>
                <TableHead>Cód. Tarjeta</TableHead>
                <TableHead>Puntos</TableHead>
                <TableHead>Visitas</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                    <p>Cargando clientes...</p>
                  </TableCell>
                </TableRow>
              ) : filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    {searchTerm ? "No se encontraron clientes con ese criterio." : "Aún no tienes clientes registrados en tu programa."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground"/>
                        {customer.fullName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">{customer.loyaltyCardCode}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{customer.points.toLocaleString()}</TableCell>
                    <TableCell className="font-medium">{customer.visits.toLocaleString()}</TableCell>
                    <TableCell>{customer.phone}</TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewHistory(customer)}>
                                <Eye className="mr-2 h-4 w-4" /> Ver Historial
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditCustomer(customer)}>
                                <Edit className="mr-2 h-4 w-4" /> Editar Cliente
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

      <Dialog open={isHistoryModalOpen} onOpenChange={setIsHistoryModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Historial de {selectedCustomer?.fullName}</DialogTitle>
            <DialogDescription>
              Aquí se muestran todas las transacciones para este cliente.
              <br />
              Código de Tarjeta: <Badge variant="secondary">{selectedCustomer?.loyaltyCardCode}</Badge>
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 max-h-[60vh] overflow-y-auto">
            {loadingHistory ? (
              <div className="flex justify-center items-center h-24">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : history.length === 0 ? (
              <p className="text-center text-muted-foreground">No hay transacciones registradas.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Movimiento</TableHead>
                    <TableHead>Cantidad</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="font-medium capitalize">
                          {renderMovementTitle(tx)}
                      </TableCell>
                      <TableCell>
                          {renderMovementDetails(tx)}
                      </TableCell>
                      <TableCell>
                          <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>{tx.timestamp ? tx.timestamp.toLocaleString() : '-'}</span>
                          </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
       <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Cliente: {selectedCustomer?.fullName}</DialogTitle>
            <DialogDescription>
              Modifica los datos del cliente o reemplaza su tarjeta de lealtad.
            </DialogDescription>
          </DialogHeader>
          {selectedCustomer && businessId && (
            <EditarClienteForm 
                customer={selectedCustomer}
                businessId={businessId}
                onSuccess={handleUpdateSuccess}
            />
          )}
        </DialogContent>
      </Dialog>
      
      <Dialog open={isNewModalOpen} onOpenChange={setIsNewModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Registrar Nuevo Cliente</DialogTitle>
                <DialogDescription>
                    Ingresa los datos del cliente y asígnale una tarjeta de lealtad disponible.
                </DialogDescription>
            </DialogHeader>
            {businessId && (
                <RegistrarClienteForm 
                    businessId={businessId}
                    onSuccess={handleNewCustomerSuccess}
                />
            )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
