
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Printer, Download, Copy, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface LoyaltyCard {
  id: string;
  code: string;
  generatedAt: Date;
  status: 'Unassigned' | 'Assigned';
}

function generateRandomCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export default function TarjetasPage() {
    const [cards, setCards] = useState<LoyaltyCard[]>([]);
    const [batchSize, setBatchSize] = useState(5);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const { toast } = useToast();

    const handleGenerateOne = () => {
        const newCard: LoyaltyCard = {
            id: self.crypto.randomUUID(),
            code: generateRandomCode(),
            generatedAt: new Date(),
            status: 'Unassigned',
        };
        setCards(prev => [newCard, ...prev]);
        toast({ title: "Tarjeta Generada", description: `Se ha creado la tarjeta con el código ${newCard.code}.` });
    };

    const handleGenerateBatch = () => {
        const newCards: LoyaltyCard[] = [];
        for (let i = 0; i < batchSize; i++) {
            newCards.push({
                id: self.crypto.randomUUID(),
                code: generateRandomCode(),
                generatedAt: new Date(),
                status: 'Unassigned',
            });
        }
        setCards(prev => [...newCards, ...prev]);
        toast({ title: "Lote Generado", description: `Se han creado ${batchSize} nuevas tarjetas.` });
    };

    const handlePrint = (code?: string) => {
        // In a real app, this would open a print dialog with a formatted view of the card(s)
        const codesToPrint = code ? [code] : cards.map(c => c.code);
        alert(`Simulando impresión para tarjetas:\n${codesToPrint.join('\n')}`);
        console.log("Printing cards:", codesToPrint);
    };

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000); // Reset after 2 seconds
    }


  return (
    <main className="flex-grow p-4 md:p-8 space-y-8">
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
                    <Button onClick={handleGenerateOne} className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Generar 1 Nueva Tarjeta
                    </Button>

                    <div className="flex items-end gap-4">
                        <div className="flex-grow">
                            <Label htmlFor="batch-size">Cantidad de tarjetas</Label>
                            <Input
                                id="batch-size"
                                type="number"
                                value={batchSize}
                                onChange={(e) => setBatchSize(Math.max(1, Math.min(10, Number(e.target.value))))}
                                min="1"
                                max="10"
                            />
                        </div>
                        <Button onClick={handleGenerateBatch} variant="secondary">
                            <Download className="mr-2 h-4 w-4" />
                            Generar Lote
                        </Button>
                    </div>
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <CardTitle>Imprimir Tarjetas</CardTitle>
                    <CardDescription>Imprime todas las tarjetas generadas en esta sesión.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Button onClick={() => handlePrint()} disabled={cards.length === 0} className="w-full">
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimir Todas ({cards.length})
                    </Button>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
            <CardTitle>Tarjetas Generadas Recientemente</CardTitle>
            <CardDescription>
                Aquí puedes ver las tarjetas que has generado en esta sesión.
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
                {cards.length > 0 ? cards.map((card) => (
                    <TableRow key={card.id}>
                    <TableCell className="font-mono flex items-center gap-2">
                        {card.code}
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleCopyCode(card.code)}>
                            {copiedCode === card.code ? <Check className="text-green-500" /> : <Copy />}
                        </Button>
                    </TableCell>
                    <TableCell>{card.generatedAt.toLocaleString()}</TableCell>
                    <TableCell>{card.status}</TableCell>
                    <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => handlePrint(card.code)}>
                            <Printer className="mr-2 h-4 w-4" />
                            Imprimir
                        </Button>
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
    </main>
  );
}
