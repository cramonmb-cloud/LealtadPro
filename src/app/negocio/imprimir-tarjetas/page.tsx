
"use client";

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import QRCode from "react-qr-code";
import { Loader2, Building, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Client } from '@/services/clientService';

function PrintView() {
    const searchParams = useSearchParams();
    const [codes, setCodes] = useState<string[]>([]);
    const [business, setBusiness] = useState<Client | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Fetch codes from URL
        const codesParam = searchParams.get('codes');
        if (codesParam) {
            setCodes(codesParam.split(','));
        }

        // Fetch business info from localStorage
        const session = localStorage.getItem('business-session');
        if (session) {
            const parsedBusiness: Client = JSON.parse(session);
            setBusiness(parsedBusiness);
        }
        setIsLoading(false);
    }, [searchParams]);

    // Trigger print dialog once data is ready
    useEffect(() => {
        if (!isLoading && codes.length > 0 && business) {
            setTimeout(() => window.print(), 500); // Delay to allow QR codes to render
        }
    }, [isLoading, codes, business]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <Loader2 className="h-12 w-12 animate-spin" />
                <p className="mt-4 text-lg">Preparando tarjetas para imprimir...</p>
            </div>
        );
    }
    
    if (codes.length === 0) {
        return <div className="p-8 text-center">No se han proporcionado códigos de tarjeta para imprimir.</div>;
    }

    return (
        <div className="bg-white text-black p-4 print:p-0">
            <header className="py-4 px-8 print:hidden flex justify-between items-center border-b">
                <h1 className="text-2xl font-bold">Vista de Impresión</h1>
                <Button onClick={() => window.print()}>
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir
                </Button>
            </header>
            
            <main id="print-area" className="grid grid-cols-3 gap-4 p-8 print:grid-cols-3 print:p-2 print:gap-2">
                {codes.map(code => (
                    <Card key={code} className="break-inside-avoid border-black border-2 rounded-lg max-h-[4.5cm] flex flex-col">
                        <CardContent className="flex flex-col items-center justify-center p-2 flex-grow">
                            {business && (
                                <div className="flex items-center gap-1 mb-1">
                                    <Building className="h-3 w-3"/>
                                    <p className="font-bold text-xs text-center">{business.businessName}</p>
                                </div>
                            )}
                            <div className="bg-white p-1 rounded-md w-full max-w-[100px] aspect-square">
                                <QRCode
                                    value={code}
                                    size={100}
                                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                    viewBox={`0 0 100 100`}
                                />
                            </div>
                            <p className="mt-1 font-mono text-lg font-bold tracking-widest">{code}</p>
                            <p className="text-[8px] text-center mt-1 leading-tight">
                                Únete a nuestro programa de lealtad. Escanea este QR o usa el código.
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </main>
            <style jsx global>{`
                @media print {
                    body {
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .print\\:hidden { display: none; }
                    .print\\:p-0 { padding: 0; }
                    .print\\:p-2 { padding: 0.5rem; }
                    .print\\:gap-2 { gap: 0.5rem; }
                    .print\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
                }
            `}</style>
        </div>
    );
}

export default function ImprimirTarjetasPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        }>
            <PrintView />
        </Suspense>
    );
}
