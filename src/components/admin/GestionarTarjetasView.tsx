
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Trash2, MoreHorizontal, Copy, Check } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { LoyaltyCard } from "@/services/loyaltyCardService";
import { getCardsByBusiness, deleteCard } from "@/services/loyaltyCardService";
import type { Client } from "@/services/clientService";
import { Badge } from "@/components/ui/badge";

const statusConfig: Record<LoyaltyCard['status'], { label: string; className: string }> = {
    Unassigned: { label: 'Sin Asignar', className: 'bg-blue-100 text-blue-800 border-blue-200' },
    Assigned: { label: 'Asignada', className: 'bg-green-100 text-green-800 border-green-200' },
};

interface GestionarTarjetasViewProps {
    business: Client;
}

export function GestionarTarjetasView({ business }: GestionarTarjetasViewProps) {
    const [cards, setCards] = useState<LoyaltyCard[]>([]);
    const [loading, setLoading] = useState(true);
    const [cardToDelete, setCardToDelete] = useState<LoyaltyCard | null>(null);
    const [activeTab, setActiveTab] = useState<'all' | 'assigned' | 'unassigned'>('all');
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const { toast } = useToast();

    const fetchCards = async () => {
        setLoading(true);
        try {
          const fetchedCards = await getCardsByBusiness(business.id);
          setCards(fetchedCards);
        } catch (error) {
          console.error("Error fetching cards:", error);
          toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar las tarjetas." });
        } finally {
          setLoading(false);
        }
    };
    
    useEffect(() => {
        fetchCards();
    }, [business.id]);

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

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast({ title: "Código Copiado" });
        setTimeout(() => setCopiedCode(null), 2000); 
    }

    const filteredCards = cards.filter(card => {
        if (activeTab === 'all') return true;
        return card.status.toLowerCase() === activeTab;
    });

    return (
        <div className="space-y-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
                <TabsList>
                    <TabsTrigger value="all">Todas ({cards.length})</TabsTrigger>
                    <TabsTrigger value="unassigned">Sin Asignar ({cards.filter(c => c.status === 'Unassigned').length})</TabsTrigger>
                    <TabsTrigger value="assigned">Asignadas ({cards.filter(c => c.status === 'Assigned').length})</TabsTrigger>
                </TabsList>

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
                                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                                </TableCell>
                            </TableRow>
                        ) : filteredCards.length > 0 ? (
                            filteredCards.map((card) => (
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
                                        <Badge variant="outline" className={statusConfig[card.status].className}>
                                            {statusConfig[card.status].label}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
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
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24">
                                    No hay tarjetas que coincidan con este filtro.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Tabs>

            <AlertDialog open={!!cardToDelete} onOpenChange={() => setCardToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>¿Seguro que quieres eliminar esta tarjeta?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Esta acción es irreversible. Se eliminará la tarjeta <span className="font-bold font-mono">{cardToDelete?.code}</span>.
                            Solo se pueden eliminar tarjetas sin asignar.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirmed} className="bg-destructive hover:bg-destructive/90">
                            Sí, eliminar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
