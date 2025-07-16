"use client"
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Award, Shield } from 'lucide-react';
import Link from 'next/link';

export default function CustomerLogin() {
  const [loginValue, setLoginValue] = useState('');
  const router = useRouter();

  const handleLogin = () => {
    // For this prototype, any value will log the user in.
    if (loginValue) {
      router.push('/cliente/dashboard');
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
          <div className="grid gap-2">
            <Label htmlFor="customer-id">Código o Celular</Label>
            <Input 
              id="customer-id" 
              type="text" 
              placeholder="Ej: 123456789" 
              required 
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin} disabled={!loginValue}>Ingresar</Button>
        </CardFooter>
      </Card>
      <p className="mt-6 text-sm text-muted-foreground">
        ¿Eres negocio? <a href="/negocio/login" className="text-primary hover:underline">Inicia sesión aquí</a>.
      </p>

       <div className="absolute bottom-4 right-4">
        <Link href="/admin" legacyBehavior>
          <a className="text-muted-foreground hover:text-primary transition-colors" title="Acceso Administrador">
            <Shield className="h-6 w-6" />
          </a>
        </Link>
      </div>
    </div>
  );
}
