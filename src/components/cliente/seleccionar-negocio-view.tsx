
"use client";

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { findCustomersByPhone, type CustomerWithBusiness } from '@/services/customerService';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Award, Building, LogOut } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getClient } from '@/services/clientService';

type ProfileWithLogo = CustomerWithBusiness & { logoUrl?: string };

export default function SeleccionarNegocioView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const [profiles, setProfiles] = useState<ProfileWithLogo[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProfile, setSelectedProfile] = useState<ProfileWithLogo | null>(null);

    useEffect(() => {
        const phone = searchParams.get('phone');
        if (!phone) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se proporcionó un número de teléfono.' });
            router.push('/');
            return;
        }

        const fetchProfiles = async () => {
            setLoading(true);
            try {
                const foundProfiles = await findCustomersByPhone(phone);
                
                if (foundProfiles.length === 0) {
                     toast({ variant: 'destructive', title: 'Error', description: 'No se encontraron perfiles con ese número.' });
                     router.push('/');
                     return; // Early exit
                }

                // Enrich profiles with logos
                const enrichedProfiles = await Promise.all(
                    foundProfiles.map(async (profile) => {
                        const business = await getClient(profile.card.businessId);
                        return { ...profile, logoUrl: business?.logoUrl };
                    })
                );

                if (enrichedProfiles.length === 1) {
                    handleSelectProfile(enrichedProfiles[0]);
                } else {
                    setProfiles(enrichedProfiles);
                }

            } catch (err) {
                 const errorMessage = err instanceof Error ? err.message : 'Ocurrió un error al buscar tus perfiles.';
                 toast({ variant: 'destructive', title: 'Error', description: errorMessage });
                 router.push('/');
            } finally {
                setLoading(false);
            }
        };

        fetchProfiles();
    }, [searchParams, router, toast]);

    const handleSelectProfile = (profile: ProfileWithLogo) => {
        setSelectedProfile(profile); // For loading state
        const customerSession = { ...profile.customer, card: profile.card };
        localStorage.setItem('customer-session', JSON.stringify(customerSession));
        router.push('/cliente/dashboard');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative">
             <div className="flex items-center gap-3 mb-8">
                <Award className="h-10 w-10 text-primary" />
                <h1 className="text-4xl font-bold font-headline text-primary">
                Fidelidad App
                </h1>
            </div>
            <Card className="w-full max-w-sm shadow-2xl">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Selecciona un Negocio</CardTitle>
                    <CardDescription>
                        Encontramos varios perfiles asociados a tu número. Elige a cuál quieres acceder.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                    {profiles.map(profile => (
                        <Button
                            key={profile.customer.id}
                            variant="outline"
                            className="w-full h-auto justify-start p-4 text-left"
                            onClick={() => handleSelectProfile(profile)}
                            disabled={!!selectedProfile}
                        >
                             {selectedProfile?.customer.id === profile.customer.id ? (
                                <Loader2 className="mr-4 h-5 w-5 animate-spin" />
                             ) : (
                                <Avatar className="mr-4 h-8 w-8">
                                    {profile.logoUrl ? (
                                        <AvatarImage src={profile.logoUrl} alt={profile.businessName} />
                                    ) : (
                                        <AvatarFallback><Building className="h-4 w-4 text-muted-foreground" /></AvatarFallback>
                                    )}
                                </Avatar>
                             )}
                            
                            <div className="flex-grow">
                                <p className="font-semibold">{profile.businessName}</p>
                                <p className="text-xs text-muted-foreground">Puntos: {profile.customer.points.toLocaleString()}</p>
                            </div>
                        </Button>
                    ))}
                </CardContent>
            </Card>
             <div className="absolute bottom-4 right-4">
                <Link href="/">
                <Button variant="ghost" size="sm">
                    <LogOut className="mr-2 h-4 w-4" />
                    Volver
                </Button>
                </Link>
            </div>
        </div>
    );
}
