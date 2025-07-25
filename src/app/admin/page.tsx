
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { getGeneralSettings } from '@/services/settingsService';
import { authenticateAdmin, initializeDefaultAdmin } from '@/services/adminService';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  const [appName, setAppName] = useState('Lealtad Pro');
  const [appLogoUrl, setAppLogoUrl] = useState('');
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const setup = async () => {
      setInitializing(true);
      try {
        await initializeDefaultAdmin();
        const settings = await getGeneralSettings();
        setAppName(settings.appName || 'Lealtad Pro');
        setAppLogoUrl(settings.appLogoUrl || '');
      } catch (error) {
        console.error("Failed to initialize or fetch settings:", error);
        setError("No se pudo inicializar la aplicación. Intenta de nuevo.");
      } finally {
        setInitializing(false);
      }
    };
    setup();
  }, []);

  const handleLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const admin = await authenticateAdmin(username, password);
      if (admin) {
        // In a real app, you'd set a secure session/cookie here
        // For this prototype, we just navigate
        router.push('/admin/dashboard');
      } else {
        setError('Usuario o contraseña incorrectos.');
      }
    } catch (err) {
      console.error("Admin login error:", err);
      setError('Ocurrió un error al intentar iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="flex items-center gap-3 mb-8">
        {appLogoUrl ? (
          <Avatar className="h-10 w-10">
            <AvatarImage src={appLogoUrl} alt="App Logo" />
            <AvatarFallback>
              <Shield className="h-8 w-8 text-primary" />
            </AvatarFallback>
          </Avatar>
        ) : (
          <Shield className="h-10 w-10 text-primary" />
        )}
        <h1 className="text-4xl font-bold font-headline text-primary">
          {appName}
        </h1>
      </div>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Inicio de Sesión</CardTitle>
          <CardDescription>
            Ingresa tus credenciales para acceder al panel.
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
              placeholder="admin"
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
        ¿Eres cliente? <a href="/" className="text-primary hover:underline">Inicia sesión aquí</a>.
      </p>
    </div>
  );
}
