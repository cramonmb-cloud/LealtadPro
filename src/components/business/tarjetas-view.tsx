
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Copy, Check, Loader2, MoreHorizontal, Trash2, Printer, ChevronDown, FileSpreadsheet } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal } from "@/components/ui/dropdown-menu";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { LoyaltyCard } from "@/services/loyaltyCardService";
import { getCardsByBusiness, addCardsBatch, deleteCard } from "@/services/loyaltyCardService";
import * as XLSX from 'xlsx';


const statusLabels: Record<LoyaltyCard['status'], string> = {
    Unassigned: 'Sin Asignar',
    Assigned: 'Asignada',
};

export default function TarjetasView() {
    const [cards, setCards] = useState<LoyaltyCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [batchSize, setBatchSize] = useState(5);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [businessId, setBusinessId] = useState<string | null>(null);
    const [cardToDelete, setCardToDelete] = useState<LoyaltyCard | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const session = localStorage.getItem('business-session');
        if (session) {
            const client = JSON.parse(session);
            setBusinessId(client.id);
        } else {
             setLoading(false);
             toast({ variant: "destructive", title: "Error de Sesión", description: "No se pudo identificar el negocio. Por favor, inicie sesión de nuevo." });
        }
    }, [toast]);
    
    useEffect(() => {
      if (!businessId) return;

      const fetchCards = async () => {
        setLoading(true);
        try {
          const fetchedCards = await getCardsByBusiness(businessId);
          setCards(fetchedCards);
        } catch (error) {
          console.error("Error fetching cards:", error);
          toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar las tarjetas." });
        } finally {
          setLoading(false);
        }
      };
      
      fetchCards();
      
    }, [businessId, toast]);

    const handleGenerate = async (count: number) => {
      if (!businessId) {
           toast({ variant: "destructive", title: "Error", description: "No se pudo identificar el negocio para generar tarjetas." });
           return;
      }
      setGenerating(true);
      try {
          const newCards = await addCardsBatch(businessId, count);
          setCards(prev => [...newCards, ...prev].sort((a, b) => b.generatedAt.getTime() - a.generatedAt.getTime()));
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
            setCards(cards.filter(card => card.id !== cardToDelete.id));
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
            'Estado': statusLabels[card.status],
            'Fecha de Generación': card.generatedAt.toLocaleString(),
            'ID Cliente Asignado': card.customerId || 'N/A'
        }));

        const worksheet = XLSX.utils.json_to_sheet(worksheetData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Tarjetas de Fidelidad");

        worksheet['!cols'] = [
            { wch: 15 }, { wch: 15 }, { wch: 25 }, { wch: 30 },
        ];

        XLSX.writeFile(workbook, `Tarjetas_Fidelidad_${filter}_${new Date().toISOString().split('T')[0]}.xlsx`);
        toast({ title: "Exportación Exitosa", description: `Se han exportado ${dataToExport.length} tarjetas.` });
    };

    const handlePrint = (filter: 'all' | 'assigned' | 'unassigned') => {
        const codesToPrint = getFilteredCards(filter).map(c => c.code);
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
        setTimeout(() => setCopiedCode(null), 2000); 
    }


  return (
    <div className="space-y-8">
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-2xl font-bold">Tarjetas de Fidelidad</h2>
                <p className="text-muted-foreground">Genera y gestiona las tarjetas para tus clientes.</p>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card>
                <CardHeader>
                    <CardTitle>Generación Rápida</CardTitle>
                    <CardDescription>Crea tarjetas de fidelidad una por una o en lotes.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Button onClick={() => handleGenerate(1)} className="w-full" disabled={generating || !businessId}>
                        {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Generar 1 Nueva Tarjeta
                    </Button>

                    <div className="flex items-end gap-4">
                        <div className="flex-grow">
                            <Label htmlFor="batch-size">Cantidad de tarjetas</Label>
                            <Input
                                id="batch-size"
                                type="number"
                                value={batchSize}
                                onChange={(e) => setBatchSize(Math.max(1, Math.min(50, Number(e.target.value))))}
                                min="1"
                                max="50"
                            />
                        </div>
                        <Button onClick={() => handleGenerate(batchSize)} variant="secondary" disabled={generating || !businessId}>
                           {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                            Generar Lote
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <CardTitle>Imprimir y Exportar</CardTitle>
                    <CardDescription>Genera un PDF para imprimir o un Excel para gestionar.</CardDescription>
                </CardHeader>
                <CardContent>
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button className="w-full" disabled={cards.length === 0}>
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
                                    <DropdownMenuItem onClick={() => handleExport('all')}>
                                        Todas ({getFilteredCards('all').length})
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleExport('assigned')}>
                                        Asignadas ({getFilteredCards('assigned').length})
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleExport('unassigned')}>
                                        Sin Asignar ({getFilteredCards('unassigned').length})
                                    </DropdownMenuItem>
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
                                    <DropdownMenuItem onClick={() => handlePrint('all')}>
                                        Todas ({getFilteredCards('all').length})
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handlePrint('assigned')}>
                                        Asignadas ({getFilteredCards('assigned').length})
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handlePrint('unassigned')}>
                                         Sin Asignar ({getFilteredCards('unassigned').length})
                                    </DropdownMenuItem>
                                </DropdownMenuSubContent>
                                </DropdownMenuPortal>
                            </DropdownMenuSub>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
            <CardTitle>Tarjetas Generadas</CardTitle>
            <CardDescription>
                Aquí puedes ver todas las tarjetas que has generado para tu negocio.
            </CardDescription>
            </CardHeader>
            <CardContent>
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
                    <TableCell className="font-mono flex items-center gap-2">
                        {card.code}
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleCopyCode(card.code)}>
                            {copiedCode === card.code ? <Check className="text-green-500" /> : <Copy className="h-4 w-4" />}
                        </Button>
                    </TableCell>
                    <TableCell>{card.generatedAt.toLocaleString()}</TableCell>
                    <TableCell>{statusLabels[card.status]}</TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Abrir menú</span>
                                <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handlePrint('all')}>
                                    <Printer className="mr-2 h-4 w-4" />
                                    Imprimir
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
                            No se han generado tarjetas todavía.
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
  );
}
