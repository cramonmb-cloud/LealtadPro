
"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Copy, Check, Loader2, MoreHorizontal, Trash2, Printer, ChevronDown, FileSpreadsheet, PlusCircle, AlertCircle, UserPlus, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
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
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { LoyaltyCard } from "@/services/loyaltyCardService";
import { getCardsByBusiness, addCardsBatch, deleteCard, cleanExpiredClientCards } from "@/services/loyaltyCardService";
import type { Client } from "@/services/clientService";
import { getClient } from "@/services/clientService";
import type { Customer } from "@/services/customerService";
import { getAssignedCustomersByBusiness } from "@/services/customerService";
import * as XLSX from 'xlsx';
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertTitle } from "../ui/alert";
import RegistrarClienteForm from "./registrar-cliente-form";


const statusConfig: Record<LoyaltyCard['status'], { label: string; className: string }> = {
    Unassigned: { label: 'Sin Asignar', className: 'bg-blue-100 text-blue-800 border-blue-200' },
    Assigned: { label: 'Asignada', className: 'bg-green-100 text-green-800 border-green-200' },
};

export default function TarjetasView() {
    const [cards, setCards] = useState<LoyaltyCard[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [business, setBusiness] = useState<Client | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [batchSize, setBatchSize] = useState(10);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [cardToDelete, setCardToDelete] = useState<LoyaltyCard | null>(null);
    
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [cardToAssign, setCardToAssign] = useState<LoyaltyCard | null>(null);

    const { toast } = useToast();

    const customerMap = useMemo(() => {
      return new Map(customers.map(c => [c.id, c.fullName]));
    }, [customers]);

    const fetchBusinessAndCards = async () => {
        setLoading(true);
        const session = localStorage.getItem('business-session');
        if (session) {
            const client = JSON.parse(session);
            try {
                const businessData = await getClient(client.id);
                if (businessData && businessData.cardExpirationValue && businessData.cardExpirationUnit) {
                    try {
                        await cleanExpiredClientCards(client.id, businessData.cardExpirationValue, businessData.cardExpirationUnit);
                    } catch (e) {
                        console.error("Failed to clean expired cards:", e);
                    }
                }
                const [cardsData, customersData] = await Promise.all([
                    getCardsByBusiness(client.id),
                    getAssignedCustomersByBusiness(client.id)
                ]);
                setBusiness(businessData);
                setCards(cardsData);
                setCustomers(customersData);
            } catch (error) {
                console.error("Error fetching data:", error);
                toast({ variant: "destructive", title: "Error", description: "No se pudo cargar la información." });
            }
        } else {
            toast({ variant: "destructive", title: "Error de Sesión", description: "No se pudo identificar el negocio." });
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchBusinessAndCards();
    }, [toast]);
    
    const handleGenerate = async (count: number) => {
      if (!business) {
           toast({ variant: "destructive", title: "Error", description: "No se pudo identificar el negocio para generar tarjetas." });
           return;
      }
      setGenerating(true);
      try {
          const newCards = await addCardsBatch(business.id, count);
          setCards(prev => [...newCards, ...prev].sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime()));
          // Refresh business data to get updated card count
          const updatedBusiness = await getClient(business.id);
          setBusiness(updatedBusiness);
          toast({ title: count > 1 ? "Lote Generado" : "Tarjeta Generada", description: `Se han creado ${count} nuevas tarjetas.` });
      } catch (error) {
           console.error("Error generating cards:", error);
           toast({ variant: "destructive", title: "Error", description: "No se pudieron generar las tarjetas." });
      } finally {
          setGenerating(false);
      }
    };
    
    const handleDeleteConfirmed = async () => {
        if (!cardToDelete) return;

        try {
            await deleteCard(cardToDelete.id);
            // Re-fetch everything to ensure consistent state
            await fetchBusinessAndCards();
            toast({
                variant: "destructive",
                title: "Tarjeta Eliminada",
                description: `La tarjeta con código ${cardToDelete.code} ha sido eliminada.`,
            });
        } catch (error) {
             console.error("Error deleting card: ", error);
             toast({
                variant: "destructive",
                title: "Error",
                description: "No se pudo eliminar la tarjeta.",
            });
        } finally {
            setCardToDelete(null);
        }
    };

    const getFilteredCards = (filter: 'all' | 'assigned' | 'unassigned') => {
        switch (filter) {
            case 'assigned':
                return cards.filter(card => card.status === 'Assigned');
            case 'unassigned':
                return cards.filter(card => card.status === 'Unassigned');
            case 'all':
            default:
                return cards;
        }
    };

    const handleExport = (filter: 'all' | 'assigned' | 'unassigned') => {
        const dataToExport = getFilteredCards(filter);
        
        if (dataToExport.length === 0) {
            toast({ title: "Sin Datos", description: "No hay tarjetas que coincidan con el filtro para exportar." });
            return;
        }

        const worksheetData = dataToExport.map(card => ({
            'Código': card.code,
            'Estado': statusConfig[card.status].label,
            'Cliente Asignado': card.customerId ? (customerMap.get(card.customerId) || 'N/A') : 'N/A',
            'Fecha de Generación': card.generatedAt.toLocaleString(),
            'ID Cliente Asignado': card.customerId || 'N/A'
        }));

        const worksheet = XLSX.utils.json_to_sheet(worksheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Tarjetas de Fidelidad");

        worksheet['!cols'] = [
            { wch: 15 }, { wch: 15 }, { wch: 25 }, { wch: 25 }, { wch: 30 },
        ];

        XLSX.writeFile(workbook, `Tarjetas_Fidelidad_${filter}_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast({ title: "Exportación Exitosa", description: `Se han exportado ${dataToExport.length} tarjetas.` });
    };

    const handlePrint = (filter: 'all' | 'assigned' | 'unassigned', singleCode?: string) => {
        const codesToPrint = singleCode ? [singleCode] : getFilteredCards(filter).map(c => c.code);
        if (codesToPrint.length === 0) {
            toast({ title: "Sin Datos", description: "No hay tarjetas para imprimir con ese filtro." });
            return;
        }
        
        const url = `/negocio/imprimir-tarjetas?codes=${codesToPrint.join(',')}`;
        window.open(url, '_blank');
    };

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast({ title: "Código Copiado", description: `El código ${code} está en tu portapapeles.` });
        setTimeout(() => setCopiedCode(null), 2000); 
    }

    const handleOpenAssignModal = (card: LoyaltyCard) => {
        setCardToAssign(card);
        setIsAssignModalOpen(true);
    };

    const handleAssignSuccess = () => {
        setIsAssignModalOpen(false);
        setCardToAssign(null);
        fetchBusinessAndCards(); // Re-fetch all data to ensure consistency
    }
    
    const limitReached = business?.cardGenerationLimit !== undefined && cards.length >= business.cardGenerationLimit;


  return (
    <>
    <div className="space-y-8">
        <Card>
            <CardHeader>
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                     <div>
                        <CardTitle>Tarjetas Generadas</CardTitle>
                        <CardDescription>
                            Aquí puedes ver todas las tarjetas que has generado.
                        </CardDescription>
                     </div>
                     <div className="flex items-center gap-2 w-full md:w-auto">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" className="w-full md:w-auto" disabled={cards.length === 0}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Exportar / Imprimir
                                    <ChevronDown className="ml-2 h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56">
                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>
                                        <FileSpreadsheet className="mr-2 h-4 w-4" />
                                        <span>Exportar a Excel</span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                        <DropdownMenuItem onClick={() => handleExport('all')}>Todas ({getFilteredCards('all').length})</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleExport('assigned')}>Asignadas ({getFilteredCards('assigned').length})</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleExport('unassigned')}>Sin Asignar ({getFilteredCards('unassigned').length})</DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                    </DropdownMenuPortal>
                                </DropdownMenuSub>
                                <DropdownMenuSub>
                                    <DropdownMenuSubTrigger>
                                        <Printer className="mr-2 h-4 w-4" />
                                        <span>Imprimir a PDF</span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                        <DropdownMenuItem onClick={() => handlePrint('all')}>Todas ({getFilteredCards('all').length})</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handlePrint('unassigned')}>Sin Asignar ({getFilteredCards('unassigned').length})</DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                    </DropdownMenuPortal>
                                </DropdownMenuSub>
                            </DropdownMenuContent>
                        </DropdownMenu>
                     </div>
                </div>
            </CardHeader>
            <CardContent>
            <div className="p-4 border rounded-lg bg-muted/50 mb-6">
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <p className="font-semibold flex-shrink-0">Generar Nuevas Tarjetas:</p>
                    <div className="flex items-center gap-2 flex-grow w-full md:w-auto">
                        <Input
                            id="batch-size"
                            type="number"
                            className="max-w-[100px]"
                            value={batchSize}
                            onChange={(e) => setBatchSize(Math.max(1, Math.min(50, Number(e.target.value))))}
                            min="1"
                            max="50"
                            disabled={limitReached}
                        />
                         <Button onClick={() => handleGenerate(batchSize)} disabled={generating || !business || limitReached} className="flex-grow md:flex-grow-0">
                           {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                            Generar Lote
                        </Button>
                    </div>
                     <Separator orientation="vertical" className="h-6 hidden md:block" />
                     <Button onClick={() => handleGenerate(1)} variant="secondary" className="w-full md:w-auto" disabled={generating || !business || limitReached}>
                        {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Generar 1 Tarjeta
                    </Button>
                </div>
                {limitReached && (
                    <Alert variant="destructive" className="mt-4">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Límite de Tarjetas Alcanzado</AlertTitle>
                        <CardDescription>
                            Has generado {cards.length} de {business?.cardGenerationLimit} tarjetas. Para generar más, por favor contacta al administrador de la plataforma.
                        </CardDescription>
                    </Alert>
                )}
            </div>

            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Código de Tarjeta</TableHead>
                    <TableHead>Fecha de Generación</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center h-24">
                           <div className="flex justify-center items-center gap-2">
                             <Loader2 className="h-6 w-6 animate-spin" /> Cargando tarjetas...
                           </div>
                        </TableCell>
                    </TableRow>
                ) : cards.length > 0 ? cards.map((card) => (
                    <TableRow key={card.id}>
                    <TableCell>
                        <div className="flex items-center gap-2 font-mono">
                             <span>{card.code}</span>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleCopyCode(card.code)}>
                                {copiedCode === card.code ? <Check className="text-green-500" /> : <Copy className="h-4 w-4" />}
                            </Button>
                        </div>
                    </TableCell>
                    <TableCell>{card.generatedAt.toLocaleString()}</TableCell>
                    <TableCell>
                        <div className="flex flex-col items-start gap-1">
                            {card.status === 'Assigned' ? (
                                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                                    Asignada
                                </Badge>
                            ) : card.generatedBy === 'client' ? (
                                <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-200">
                                    Reg. x Cliente
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
                                    Sin Asignar
                                </Badge>
                            )}
                            {card.status === 'Assigned' && card.customerId && customerMap.get(card.customerId) && (
                                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                                    <User className="h-3 w-3" />
                                    <span>{customerMap.get(card.customerId)}</span>
                                </div>
                            )}
                        </div>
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
                                {card.status === 'Unassigned' && (
                                    <DropdownMenuItem onClick={() => handleOpenAssignModal(card)}>
                                        <UserPlus className="mr-2 h-4 w-4" />
                                        Asignar a Nuevo Cliente
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => handlePrint('all', card.code)}>
                                    <Printer className="mr-2 h-4 w-4" />
                                    Imprimir esta tarjeta
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                    className="text-red-600 focus:text-red-500" 
                                    onClick={() => setCardToDelete(card)}
                                    disabled={card.status === 'Assigned'}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Eliminar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                    </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={4} className="text-center h-24">
                            No se han generado tarjetas todavía. Usa los controles de arriba para empezar.
                        </TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
            </CardContent>
        </Card>

        <AlertDialog open={!!cardToDelete} onOpenChange={() => setCardToDelete(null)}>
            <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>¿Estás seguro de eliminar esta tarjeta?</AlertDialogTitle>
                <AlertDialogDescription>
                    Esta acción no se puede deshacer. Se eliminará permanentemente la tarjeta con el código 
                    <span className="font-bold font-mono"> {cardToDelete?.code}</span>.
                    Solo se pueden eliminar tarjetas que no han sido asignadas.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction 
                className="bg-destructive hover:bg-destructive/90"
                onClick={handleDeleteConfirmed}>
                    Sí, eliminar tarjeta
                </AlertDialogAction>
            </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
    
    <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Asignar Tarjeta: {cardToAssign?.code}</DialogTitle>
                <DialogDescription>
                    Ingresa los datos del nuevo cliente para asignarle esta tarjeta.
                </DialogDescription>
            </DialogHeader>
            {business?.id && cardToAssign && (
                <RegistrarClienteForm 
                    businessId={business.id}
                    preselectedCardCode={cardToAssign.code}
                    onSuccess={handleAssignSuccess}
                />
            )}
        </DialogContent>
    </Dialog>
    </>
  );
}

