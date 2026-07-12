
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, User, Star, ScanLine, X, Search, Award, Camera, Footprints, CheckCircle, Plus, RefreshCw } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useToast } from '@/hooks/use-toast';
import type { Customer } from '@/services/customerService';
import { findCustomersByPhone, getCustomer, addPointsToCustomer, addVisitToCustomer, addPointsAndVisitsToCustomer, updateCustomerInSession } from '@/services/customerService';
import { findCardByCode } from '@/services/loyaltyCardService';
import { useZxing } from "react-zxing";
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';


export default function RegistrarPuntosView() {
    const { toast } = useToast();
    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [pointsToAdd, setPointsToAdd] = useState('');
    const [visitsToAdd, setVisitsToAdd] = useState('1');
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState("manual");
    const [isScanning, setIsScanning] = useState(false);
    const [businessId, setBusinessId] = useState<string | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const session = localStorage.getItem('business-session');
        if (session) {
            setBusinessId(JSON.parse(session).id);
        }
    }, []);
    
    const findCustomer = async (identifier: string) => {
        if (!identifier || !businessId) return;
        setLoading(true);
        setError(null);
        setCustomer(null);

        try {
            let foundCustomer: Customer | null = null;
            
            const profiles = await findCustomersByPhone(identifier);
            const profileForThisBusiness = profiles.find(p => p.card.businessId === businessId);

            if (profileForThisBusiness) {
                foundCustomer = profileForThisBusiness.customer;
            }

            if (!foundCustomer) {
                const card = await findCardByCode(identifier);
                if (card && card.customerId && card.businessId === businessId) {
                    foundCustomer = await getCustomer(card.customerId);
                }
            }

            if (foundCustomer) {
                setCustomer(foundCustomer);
                setActiveTab("manual");
                setIsScanning(false);
                toast({ title: "Cliente Encontrado", description: `Mostrando datos de ${foundCustomer.fullName}.` });
            } else {
                setError("No se encontró ningún cliente en este negocio con ese código o número de celular.");
            }
        } catch (err) {
            console.error("Error finding customer:", err);
            setError("Ocurrió un error al buscar al cliente.");
        } finally {
            setLoading(false);
        }
    };
    
    const handleManualSearch = () => {
        findCustomer(searchValue);
    };
    
    const handleSuccessAndReset = (updatedCustomer: Customer) => {
        setCustomer(updatedCustomer);
        updateCustomerInSession(updatedCustomer);
        setShowSuccess(true);
        setPointsToAdd('');
        setVisitsToAdd('1');
    }

    const handleAccreditSelection = async () => {
        if (!customer) return;
        const points = Number(pointsToAdd) || 0;
        const visits = Number(visitsToAdd) || 0;

        if (points <= 0 && visits <= 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, ingrese puntos o visitas a acreditar.' });
            return;
        }

        setLoading(true);
        try {
            const updatedCustomer = await addPointsAndVisitsToCustomer(customer.id, points, visits);
            let desc = '';
            if (points > 0 && visits > 0) {
                desc = `${points} puntos y ${visits} visita(s) acreditados para ${customer.fullName}.`;
            } else if (points > 0) {
                desc = `${points} puntos acreditados para ${customer.fullName}.`;
            } else {
                desc = `${visits} visita(s) registrada(s) para ${customer.fullName}.`;
            }
            toast({ title: "¡Éxito!", description: desc });
            handleSuccessAndReset(updatedCustomer);
        } catch (err) {
            console.error("Error accrediting selection:", err);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo realizar la acreditación.' });
        } finally {
            setLoading(false);
        }
    };

    const addToPoints = (amount: number) => {
        setPointsToAdd(prev => String(Number(prev || 0) + amount));
    };

    const resetForNewSearch = () => {
        setCustomer(null);
        setSearchValue('');
        setPointsToAdd('');
        setVisitsToAdd('1');
        setError(null);
        setShowSuccess(false);
        setIsScanning(activeTab === 'qr');
    };
    
    useEffect(() => {
       setIsScanning(activeTab === 'qr');
    }, [activeTab]);


    const CameraView = () => {
        const [cameraError, setCameraError] = useState<string | null>(null);
        const { ref } = useZxing({
            paused: !isScanning,
            onDecodeResult(result) {
                if (result) {
                    setIsScanning(false);
                    findCustomer(result.getText());
                }
            },
            onError(err) {
                console.error("ZXing error: ", err);
                if (err.name === 'NotAllowedError') {
                    setCameraError("Permiso de cámara denegado. Por favor, habilítalo en los ajustes de tu navegador.");
                } else if (err.name === 'NotFoundException' || err.name === 'NotFoundError') {
                    setCameraError("No se encontró una cámara. Por favor, conecta una cámara e inténtalo de nuevo.");
                } else {
                    setCameraError("Ocurrió un error con la cámara. Inténtalo de nuevo.");
                }
                setIsScanning(false);
            },
        });

        return (
            <div className="relative w-full aspect-square rounded-md overflow-hidden border bg-muted flex items-center justify-center">
                 <video ref={ref} className="w-full h-full object-cover" />
                 <div className="absolute inset-0 border-8 border-white/30 rounded-md pointer-events-none" />
                {!isScanning && !cameraError && (
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white p-4 text-center">
                        <Camera className="h-10 w-10 mb-2"/>
                        <p className="font-semibold text-lg">Activando Cámara</p>
                        <p className="text-sm">Apunta el código QR del cliente al centro de la pantalla.</p>
                    </div>
                 )}
                {cameraError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white p-4 text-center">
                        <Camera className="h-10 w-10 mb-2 text-destructive"/>
                        <p className="font-semibold text-lg">Cámara no disponible</p>
                        <p className="text-sm">{cameraError}</p>
                    </div>
                )}
            </div>
        )
    }


    return (
        <div className="flex justify-center">
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle>Registrar Visita o Puntos</CardTitle>
                    <CardDescription>Busca al cliente para acreditarle una visita o puntos de compra.</CardDescription>
                </CardHeader>
                <CardContent>
                    {customer ? (
                        <div className="space-y-6 animate-in fade-in">
                            <Card className={cn(
                                "p-4 space-y-4 transition-all duration-300",
                                showSuccess && "ring-2 ring-green-500 bg-green-500/10"
                                )}>
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-primary/10 rounded-full">
                                        <User className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-lg">{customer.fullName}</p>
                                        <p className="text-sm text-muted-foreground">{customer.phone}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                        <Star className="h-7 w-7 text-yellow-500" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Puntos</p>
                                            <p className="text-xl font-bold">{customer.points.toLocaleString()}</p>
                                        </div>
                                    </div>
                                     <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                                        <Footprints className="h-7 w-7 text-primary/80" />
                                        <div>
                                            <p className="text-sm text-muted-foreground">Visitas</p>
                                            <p className="text-xl font-bold">{customer.visits.toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <div className="min-h-[220px]">
                                {showSuccess ? (
                                    <div className="flex flex-col items-center justify-center text-center p-8 bg-green-500/10 rounded-lg animate-in fade-in zoom-in-95 space-y-6">
                                        <div>
                                            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2"/>
                                            <p className="font-bold text-lg text-green-700">¡Saldo Actualizado!</p>
                                            <p className="text-sm text-muted-foreground">El cliente puede ver sus nuevos saldos en su panel.</p>
                                        </div>
                                        <Button
                                            size="lg"
                                            className="w-full shadow-lg hover:shadow-primary/30 transition-shadow animate-in slide-in-from-bottom-4 duration-500"
                                            onClick={resetForNewSearch}
                                        >
                                            <RefreshCw className="mr-2 h-5 w-5" />
                                            Buscar Otro Cliente
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-6 animate-in fade-in">
                                       <div className="grid grid-cols-2 gap-4">
                                           <div className="space-y-2">
                                               <Label htmlFor="visits">Visitas a Acreditar</Label>
                                               <Input 
                                                   id="visits" 
                                                   type="tel" 
                                                   min="0" 
                                                   value={visitsToAdd} 
                                                   onChange={(e) => setVisitsToAdd(e.target.value.replace(/\D/g, ''))}
                                                   disabled={loading}
                                                   className="text-center font-bold text-lg"
                                               />
                                               <div className="flex justify-center gap-1.5 pt-1">
                                                   {[0, 1, 2].map(v => (
                                                       <Button key={v} type="button" variant="outline" size="sm" className="h-7 text-xs px-3" onClick={() => setVisitsToAdd(String(v))} disabled={loading}>
                                                           {v}
                                                       </Button>
                                                   ))}
                                               </div>
                                           </div>

                                           <div className="space-y-2">
                                               <Label htmlFor="points">Puntos a Acreditar</Label>
                                               <Input 
                                                   id="points" 
                                                   type="tel" 
                                                   placeholder="Ej: 100" 
                                                   value={pointsToAdd} 
                                                   onChange={(e) => setPointsToAdd(e.target.value.replace(/\D/g, ''))} 
                                                   disabled={loading}
                                                   className="text-center font-bold text-lg"
                                               />
                                               <div className="flex justify-center gap-1.5 pt-1 overflow-x-auto whitespace-nowrap scrollbar-none">
                                                   {[10, 20, 50, 100].map(p => (
                                                       <Button key={p} type="button" variant="outline" size="sm" className="h-7 text-xs px-2" onClick={() => addToPoints(p)} disabled={loading}>
                                                           +{p}
                                                       </Button>
                                                   ))}
                                               </div>
                                           </div>
                                       </div>

                                       <Button className="w-full h-12 text-base font-semibold" onClick={handleAccreditSelection} disabled={loading || (Number(pointsToAdd) <= 0 && Number(visitsToAdd) <= 0)}>
                                           {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-5 w-5" />}
                                           Acreditar Selección
                                       </Button>

                                       <Separator className="my-2" />
                                        <Button 
                                            variant="outline"
                                            size="lg" 
                                            className="w-full transition-all hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50"
                                            onClick={resetForNewSearch}
                                            disabled={loading}
                                        >
                                            <RefreshCw className="mr-2 h-4 w-4" /> Cancelar y Buscar Otro
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <Tabs defaultValue="manual" value={activeTab} onValueChange={setActiveTab} className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="manual">
                                    <Search className="mr-2 h-4 w-4" /> Ingreso Manual
                                </TabsTrigger>
                                <TabsTrigger value="qr" onClick={() => setIsScanning(true)}>
                                    <ScanLine className="mr-2 h-4 w-4" /> Escanear QR
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="manual" className="pt-4">
                                <div className="space-y-2">
                                    <Label htmlFor="search">Código de Tarjeta o Celular del Cliente</Label>
                                    <div className="flex gap-2">
                                        <Input 
                                            id="search"
                                            type="tel"
                                            placeholder="Ingresa el código o celular..."
                                            value={searchValue}
                                            onChange={e => setSearchValue(e.target.value.replace(/\D/g, ''))}
                                            onKeyPress={(e) => e.key === 'Enter' && handleManualSearch()}
                                        />
                                        <Button onClick={handleManualSearch} disabled={loading || !businessId}>
                                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                                            Buscar
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>
                            <TabsContent value="qr" className="pt-4">
                                    <CameraView />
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
    );
}
