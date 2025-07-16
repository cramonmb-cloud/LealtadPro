
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { authenticateClient } from '@/services/clientService';

export default function NegocioLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Por favor, ingresa tu usuario y contraseña.');
      setLoading(false);
      return;
    }

    try {
      const client = await authenticateClient(username, password);
      if (client) {
        // Store client session in localStorage
        localStorage.setItem('business-session', JSON.stringify(client));
        router.push('/negocio/dashboard');
      } else {
        setError('Usuario o contraseña incorrectos.');
      }
    } catch (err) {
      console.error("Login error:", err);
      setError('Ocurrió un error al intentar iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="flex items-center gap-3 mb-8">
        <Building className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-bold font-headline text-primary">
          Panel de Negocio
        </h1>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Inicio de Sesión</CardTitle>
          <CardDescription>
            Ingresa con las credenciales que te proporcionó el administrador.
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
            <Label htmlFor="username">Usuario</Label>
            <Input
              id="username"
              type="text"
              placeholder="Ej: cafe_sol"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !loading && handleLogin()}
              disabled={loading}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Ingresar
          </Button>
        </CardFooter>
      </Card>
       <p className="mt-6 text-sm text-muted-foreground">
        ¿Eres cliente final? <a href="/" className="text-primary hover:underline">Inicia sesión aquí</a>.
      </p>
    </div>
  );
}
