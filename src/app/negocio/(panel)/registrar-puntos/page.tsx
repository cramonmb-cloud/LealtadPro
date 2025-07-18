
"use client";

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, User, Star, ScanLine, X, Search, Award, Camera } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';
import type { Customer } from '@/services/customerService';
import { findCustomerByPhone, getCustomer, addPointsToCustomer } from '@/services/customerService';
import { findCardByCode } from '@/services/loyaltyCardService';
import { useZxing } from "react-zxing";


export default function RegistrarPuntosPage() {
    const { toast } = useToast();
    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [pointsToAdd, setPointsToAdd] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState("manual");
    const [isPaused, setIsPaused] = useState(false);
    
    const findCustomer = async (identifier: string) => {
        if (!identifier) return;
        setLoading(true);
        setError(null);
        setCustomer(null);

        try {
            let foundCustomer: Customer | null = null;
            // Try searching by phone first
            foundCustomer = await findCustomerByPhone(identifier);

            // If not found, try searching by card code
            if (!foundCustomer) {
                const card = await findCardByCode(identifier);
                if (card && card.customerId) {
                    foundCustomer = await getCustomer(card.customerId);
                }
            }

            if (foundCustomer) {
                setCustomer(foundCustomer);
                setActiveTab("manual"); // Switch back to manual tab to show results
                toast({ title: "Cliente Encontrado", description: `Mostrando datos de ${foundCustomer.fullName}.` });
            } else {
                setError("No se encontró ningún cliente con ese código o número de celular.");
                setIsPaused(false); // Allow scanning again
            }
        } catch (err) {
            console.error("Error finding customer:", err);
            setError("Ocurrió un error al buscar al cliente.");
            setIsPaused(false); // Allow scanning again
        } finally {
            setLoading(false);
        }
    };
    
    const handleManualSearch = () => {
        findCustomer(searchValue);
    };

    const handleAddPoints = async () => {
        if (!customer || !pointsToAdd || +pointsToAdd <= 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, ingrese una cantidad de puntos válida.' });
            return;
        }
        setLoading(true);
        try {
            const newTotalPoints = await addPointsToCustomer(customer.id, +pointsToAdd);
            setCustomer(prev => prev ? { ...prev, points: newTotalPoints } : null);
            toast({ title: "¡Éxito!", description: `${pointsToAdd} puntos han sido acreditados a ${customer.fullName}.` });
            setPointsToAdd('');
        } catch (err) {
            console.error("Error adding points:", err);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron acreditar los puntos.' });
        } finally {
            setLoading(false);
        }
    };

    const resetCustomer = () => {
        setCustomer(null);
        setSearchValue('');
        setPointsToAdd('');
        setError(null);
        setIsPaused(false); // Re-enable scanner
    };
    
    useEffect(() => {
        // When switching away from QR tab, pause the scanner
        if (activeTab !== 'qr') {
            setIsPaused(true);
        } else {
            // When switching to QR tab, unpause scanner and reset permissions check
            setIsPaused(false);
        }
    }, [activeTab]);


    const CameraView = () => {
        const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);

        const { ref } = useZxing({
            onDecodeResult(result) {
                if (isPaused) return;
                const code = result.getText();
                findCustomer(code);
                setIsPaused(true);
            },
            onError(err) {
                console.error("ZXing error: ", err);
                if (err instanceof DOMException && err.name === 'NotAllowedError') {
                     setHasCameraPermission(false);
                } else if(err) {
                    setHasCameraPermission(false);
                }
            },
            onMediaStream(stream) {
                if (stream) {
                    setHasCameraPermission(true);
                }
            },
            paused: isPaused,
        });

        return (
            <div className="relative w-full aspect-square rounded-md overflow-hidden border bg-muted flex items-center justify-center">
                <video ref={ref} className="w-full h-full object-cover" />
                <div className="absolute inset-0 border-8 border-white/30 rounded-md pointer-events-none" />
                 {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-4 text-center">
                        <Camera className="h-10 w-10 mb-2 text-destructive"/>
                        <p className="font-semibold text-lg">Cámara no disponible</p>
                        <p className="text-sm">Por favor, permite el acceso a la cámara en los ajustes de tu navegador para usar esta función.</p>
                    </div>
                )}
                {hasCameraPermission === undefined && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <p className="mt-2">Iniciando cámara...</p>
                    </div>
                )}
            </div>
        )
    }


    return (
        <main className="flex-grow p-4 md:p-8">
            <div className="flex justify-center">
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <CardTitle>Registrar Puntos</CardTitle>
                        <CardDescription>Busca al cliente para acreditarle sus puntos de visita.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {customer ? (
                            <div className="space-y-6 animate-in fade-in">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">Cliente Encontrado</h3>
                                     <Button variant="ghost" size="sm" onClick={resetCustomer}>
                                        <X className="mr-2 h-4 w-4" /> Buscar Otro
                                    </Button>
                                </div>
                                <div className="p-4 border rounded-lg bg-background/50 space-y-4">
                                     <div className="flex items-center gap-3">
                                        <div className="p-2 bg-muted rounded-full">
                                            <User className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg">{customer.fullName}</p>
                                            <p className="text-sm text-muted-foreground">{customer.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                         <div className="p-2 bg-muted rounded-full">
                                            <Award className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-lg">{customer.points.toLocaleString()} Puntos</p>
                                            <p className="text-sm text-muted-foreground">Balance Actual</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="points" className="text-base">Puntos a Acreditar</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            id="points"
                                            type="number"
                                            placeholder="Ej: 100"
                                            value={pointsToAdd}
                                            onChange={(e) => setPointsToAdd(e.target.value)}
                                            className="text-lg h-12"
                                            min="1"
                                        />
                                        <Button size="lg" onClick={handleAddPoints} disabled={loading}>
                                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Star className="mr-2 h-5 w-5" />}
                                            Acreditar
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <Tabs defaultValue="manual" value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="manual">
                                        <Search className="mr-2 h-4 w-4" /> Ingreso Manual
                                    </TabsTrigger>
                                    <TabsTrigger value="qr">
                                        <ScanLine className="mr-2 h-4 w-4" /> Escanear QR
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent value="manual" className="pt-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="search">Código de Tarjeta o Celular del Cliente</Label>
                                        <div className="flex gap-2">
                                            <Input 
                                                id="search"
                                                placeholder="Ingresa el código o celular..."
                                                value={searchValue}
                                                onChange={e => setSearchValue(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && handleManualSearch()}
                                            />
                                            <Button onClick={handleManualSearch} disabled={loading}>
                                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                                                Buscar
                                            </Button>
                                        </div>
                                    </div>
                                </TabsContent>
                                <TabsContent value="qr" className="pt-4">
                                     {activeTab === 'qr' && <CameraView />}
                                </TabsContent>
                                {error && (
                                    <Alert variant="destructive" className="mt-4">
                                        <AlertTitle>Error</AlertTitle>
                                        <AlertDescription>{error}</AlertDescription>
                                    </Alert>
                                )}
                            </Tabs>
                        )}
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
