
"use client"
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Award, Shield, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { findCardByCode, getCardById } from '@/services/loyaltyCardService';
import { findCustomerByPhone, getCustomer } from '@/services/customerService';
import { getClient } from '@/services/clientService';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CustomerLogin() {
  const [loginValue, setLoginValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    const value = loginValue.trim();
    if (!value) {
      setError('Por favor, ingresa un código o celular.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      // 1. Try to find a customer by phone number first.
      const customer = await findCustomerByPhone(value);

      if (customer && customer.loyaltyCardId) {
        // Customer found by phone, get their card and log in.
        const card = await getCardById(customer.loyaltyCardId);
        if (card) {
           const business = await getClient(card.businessId);
           const customerSession = { ...customer, card, theme: business?.theme };
           localStorage.setItem('customer-session', JSON.stringify(customerSession));
           await router.push('/cliente/dashboard');
           return;
        } else {
           throw new Error('No se pudo encontrar la tarjeta de fidelidad asociada a este cliente.');
        }
      }

      // 2. If no customer found by phone, assume it's a card code.
      const card = await findCardByCode(value);
      
      if (card) {
        if (card.status === 'Unassigned') {
          // First time login, redirect to registration
          await router.push(`/cliente/registro?code=${card.code}`);
        } else if (card.status === 'Assigned' && card.customerId) {
           const assignedCustomer = await getCustomer(card.customerId);
            if (assignedCustomer) {
                const business = await getClient(card.businessId);
                const customerSession = { ...assignedCustomer, card, theme: business?.theme };
                localStorage.setItem('customer-session', JSON.stringify(customerSession));
                await router.push('/cliente/dashboard');
                return;
            } else {
                 setError('No se pudo encontrar al cliente asociado a esta tarjeta. Por favor, inicie sesión con su celular.');
            }
        } else {
           setError('El estado de esta tarjeta no es válido o no está asociada a un cliente.');
        }
      } else {
        // Not a valid phone or card code
        setError('El código de tarjeta o celular no es válido.');
      }
    } catch (err) {
      console.error("Login error:", err);
      const message = err instanceof Error ? err.message : 'Ocurrió un error al intentar iniciar sesión. Por favor, intenta de nuevo.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground p-4 relative">
      <div className="flex items-center gap-3 mb-8">
        <Award className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-bold font-headline text-primary">
          Fidelidad App
        </h1>
      </div>
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Acceso Cliente</CardTitle>
          <CardDescription>
            Ingresa tu código de tarjeta o número de celular para continuar.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
           {error && (
             <Alert variant="destructive">
               <AlertTitle>Error de Acceso</AlertTitle>
               <AlertDescription>
                 {error}
               </AlertDescription>
             </Alert>
          )}
          <div className="grid gap-2">
            <Label htmlFor="customer-id">Código o Celular</Label>
            <Input 
              id="customer-id" 
              type="text" 
              placeholder="Ej: 5512345678 o 123456" 
              required 
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !loading && handleLogin()}
              disabled={loading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin} disabled={!loginValue || loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Ingresar
          </Button>
        </CardFooter>
      </Card>
      <p className="mt-6 text-sm text-muted-foreground">
        ¿Eres negocio? <a href="/negocio/login" className="text-primary hover:underline">Inicia sesión aquí</a>.
      </p>

       <div className="absolute bottom-4 right-4">
        <Link href="/admin">
          <div className="text-muted-foreground hover:text-primary transition-colors cursor-pointer" title="Acceso Administrador">
            <Shield className="h-6 w-6" />
          </div>
        </Link>
      </div>
    </div>
  );
}
