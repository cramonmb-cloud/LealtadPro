
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Star, Calendar, History, Footprints } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { PointTransaction } from "@/services/customerService";
import { getPointTransactionsForCustomer } from "@/services/customerService";

interface TransactionHistoryProps {
    customerId: string;
}

export function TransactionHistory({ customerId }: TransactionHistoryProps) {
    const [history, setHistory] = useState<PointTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        if (!customerId) return;
        
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const customerHistory = await getPointTransactionsForCustomer(customerId);
                setHistory(customerHistory);
            } catch (error) {
                console.error("Error fetching history:", error);
                toast({ variant: "destructive", title: "Error", description: "No se pudo cargar tu historial." });
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, [customerId, toast]);

    return (
        <section>
             <h2 className="text-3xl font-bold mb-4 font-headline flex items-center gap-2">
                <History className="h-8 w-8 text-primary/80" />
                Historial de Actividad
            </h2>
            <Card>
                <CardHeader>
                    <CardTitle>Mis Movimientos</CardTitle>
                    <CardDescription>
                        Aquí puedes ver todas las veces que has acumulado puntos o registrado visitas.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Movimiento</TableHead>
                            <TableHead>Cantidad</TableHead>
                            <TableHead>Fecha</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {loading ? (
                            <TableRow>
                            <TableCell colSpan={3} className="text-center h-24">
                                <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                                <p>Cargando tu historial...</p>
                            </TableCell>
                            </TableRow>
                        ) : history.length === 0 ? (
                            <TableRow>
                            <TableCell colSpan={3} className="text-center h-24">
                                Aún no tienes movimientos registrados.
                            </TableCell>
                            </TableRow>
                        ) : (
                            history.map((tx) => (
                            <TableRow key={tx.id}>
                                <TableCell className="font-medium capitalize">
                                    {tx.type === 'points' ? 'Puntos' : 'Visita'}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2 font-medium">
                                        {tx.type === 'points' ? (
                                            <>
                                                <Star className="h-4 w-4 text-yellow-500" />
                                                <span className="text-green-600">+{tx.pointsAdded?.toLocaleString() || 0}</span>
                                            </>
                                        ) : (
                                            <>
                                                <Footprints className="h-4 w-4 text-primary/80" />
                                                <span className="text-blue-600">+{tx.visitsAdded?.toLocaleString() || 0}</span>
                                            </>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="h-4 w-4" />
                                        <span>{tx.timestamp ? tx.timestamp.toLocaleString() : '-'}</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                            ))
                        )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </section>
    );
}
