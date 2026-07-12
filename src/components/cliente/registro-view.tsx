
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { findCardByCode } from "@/services/loyaltyCardService";
import { createCustomerAndAssignCard } from "@/services/customerService";
import { getClient } from "@/services/clientService";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

export default function RegistroView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [cardCode, setCardCode] = useState<string | null>(null);
  const [cardId, setCardId] = useState<string | null>(null);
  const [businessName, setBusinessName] = useState<string | null>(null);
  const [businessLogo, setBusinessLogo] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get('code');
    if (!code) {
      toast({ variant: 'destructive', title: 'Error', description: 'Código de tarjeta no proporcionado.' });
      router.push('/');
      return;
    }

    const verifyCode = async () => {
        setVerifying(true);
        try {
            const card = await findCardByCode(code);
            if (card && card.status === 'Unassigned') {
                setCardCode(code);
                setCardId(card.id);
                const business = await getClient(card.businessId);
                if (business) {
                    setBusinessName(business.businessName);
                    setBusinessLogo(business.logoUrl);
                } else {
                    throw new Error("No se pudo encontrar el negocio asociado a esta tarjeta.");
                }
            } else {
                 toast({ variant: 'destructive', title: 'Error', description: 'Este código de tarjeta no es válido o ya ha sido registrado.' });
                 router.push('/');
            }
        } catch (err) {
            console.error(err);
            const errorMessage = err instanceof Error ? err.message : 'Ocurrió un error al verificar tu código.';
            toast({ variant: 'destructive', title: 'Error', description: errorMessage });
            router.push('/');
        } finally {
            setVerifying(false);
        }
    };
    
    verifyCode();

  }, [searchParams, router, toast]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cardCode || !cardId) return;

    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      // This function now handles creating the session automatically
      await createCustomerAndAssignCard({
        fullName: data.fullName as string,
        phone: data.phone as string,
        cardId: cardId,
      });
      
      toast({
        title: "¡Bienvenido/a!",
        description: "Tu cuenta ha sido creada exitosamente. Redirigiendo a tu panel...",
      });
      
      // The function above already set the session, so we can just redirect.
      router.push("/cliente/dashboard");

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Error de Registro",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
         <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="mt-4">Verificando código...</p>
        </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4">
       <div className="flex flex-col items-center text-center gap-3 mb-8">
        <Avatar className="h-20 w-20">
            {businessLogo ? (
                <AvatarImage src={businessLogo} alt={businessName || 'Logo'} />
            ) : (
                <AvatarFallback><Award className="h-10 w-10 text-primary" /></AvatarFallback>
            )}
        </Avatar>
        <h1 className="text-4xl font-bold font-headline text-primary">
          {businessName || 'Lealtad Pro'}
        </h1>
        <p className="text-xl text-foreground">Completa tu Registro</p>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>¡Casi listo!</CardTitle>
          <CardDescription>
            Ingresa tus datos para activar tu tarjeta de fidelidad.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="grid gap-6">
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="grid gap-2">
              <Label htmlFor="fullName">Nombre Completo</Label>
              <Input id="fullName" name="fullName" placeholder="Ej: Alex Doe" required />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="phone">Número de Celular</Label>
                <Input id="phone" name="phone" type="tel" placeholder="Ej: 55 1234 5678" required />
            </div>
             <p className="text-xs text-muted-foreground">Tu código de tarjeta es: <span className="font-bold font-mono">{cardCode}</span></p>

          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Finalizar Registro
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

    