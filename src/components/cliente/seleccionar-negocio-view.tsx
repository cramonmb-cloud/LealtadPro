
"use client";

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { findCustomersByPhone, type CustomerWithBusiness } from '@/services/customerService';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Award, Building, LogOut, Star, Footprints, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { getClient } from '@/services/clientService';
import { cn } from '@/lib/utils';

type ProfileWithLogo = CustomerWithBusiness & { logoUrl?: string };

export default function SeleccionarNegocioView() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const [profiles, setProfiles] = useState<ProfileWithLogo[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
    const [phone, setPhone] = useState<string | null>(null);

    useEffect(() => {
        const phoneParam = searchParams.get('phone');
        setPhone(phoneParam);

        if (!phoneParam) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se proporcionó un número de teléfono.' });
            router.push('/');
            return;
        }

        const fetchProfiles = async () => {
            setLoading(true);
            try {
                const foundProfiles = await findCustomersByPhone(phoneParam);
                
                if (foundProfiles.length === 0) {
                     toast({ variant: 'destructive', title: 'Error', description: 'No se encontraron perfiles con ese número.' });
                     router.push('/');
                     return;
                }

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
        setSelectedProfileId(profile.customer.id);
        const customerSession = { ...profile.customer, card: profile.card };
        localStorage.setItem('customer-session', JSON.stringify(customerSession));
        router.push('/cliente/dashboard');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="mt-4 text-lg">Cargando tus perfiles...</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative">
             <div className="flex items-center gap-3 mb-8">
                <Award className="h-10 w-10 text-primary" />
                <h1 className="text-4xl font-bold font-headline text-primary">
                Lealtad Pro
                </h1>
            </div>
            <Card className="w-full max-w-md shadow-2xl">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline">Selecciona un Negocio</CardTitle>
                    <CardDescription>
                        Encontramos varios perfiles asociados a tu número. Elige a cuál quieres acceder.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    {profiles.map(profile => (
                         <Card 
                            key={profile.customer.id}
                            onClick={() => handleSelectProfile(profile)}
                            className={cn(
                                "cursor-pointer transition-all hover:border-primary/50 hover:shadow-md",
                                selectedProfileId === profile.customer.id && "ring-2 ring-primary"
                            )}
                         >
                            <CardContent className="p-4 flex items-center gap-4">
                                {selectedProfileId === profile.customer.id ? (
                                    <Loader2 className="mr-4 h-6 w-6 animate-spin" />
                                ) : (
                                    <Avatar className="h-12 w-12">
                                        {profile.logoUrl ? (
                                            <AvatarImage src={profile.logoUrl} alt={profile.businessName} />
                                        ) : (
                                            <AvatarFallback><Building className="h-6 w-6 text-muted-foreground" /></AvatarFallback>
                                        )}
                                    </Avatar>
                                )}
                                <div className="flex-grow">
                                    <p className="font-bold text-lg">{profile.businessName}</p>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1.5">
                                            <Star className="h-4 w-4 text-yellow-500" />
                                            <span>{profile.customer.points.toLocaleString()}</span>
                                        </div>
                                         <div className="flex items-center gap-1.5">
                                            <Footprints className="h-4 w-4 text-primary/80" />
                                            <span>{profile.customer.visits.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                            </CardContent>
                         </Card>
                    ))}
                </CardContent>
            </Card>
             <div className="absolute bottom-4 right-4">
                <Link href={phone ? `/?phone=${phone}` : '/'}>
                <Button variant="ghost" size="sm">
                    <LogOut className="mr-2 h-4 w-4" />
                    Volver
                </Button>
                </Link>
            </div>
        </div>
    );
}

    