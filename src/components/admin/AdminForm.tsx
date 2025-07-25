
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import type { Admin, NewAdmin } from "@/services/adminService";
import { addAdmin, updateAdmin } from "@/services/adminService";

interface AdminFormProps {
  admin?: Admin | null;
  onSuccess: () => void;
}

export function AdminForm({ admin, onSuccess }: AdminFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
      name: '',
      user: '',
      password: '',
      confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (admin) {
      setFormData({
        name: admin.name,
        user: admin.user,
        password: '',
        confirmPassword: '',
      });
    } else {
        setFormData({
            name: '',
            user: '',
            password: '',
            confirmPassword: '',
        });
    }
  }, [admin]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.password !== formData.confirmPassword) {
        setError("Las contraseñas no coinciden.");
        setLoading(false);
        return;
    }
    
    if (!admin && !formData.password) {
        setError("La contraseña es obligatoria para nuevos administradores.");
        setLoading(false);
        return;
    }

    try {
        if (admin) {
            // Editing existing admin
            const updates: Partial<Admin> = {
                name: formData.name,
                user: formData.user,
            };
            if (formData.password) {
                updates.password = formData.password;
            }
            await updateAdmin(admin.id, updates);
            toast({ title: "Administrador Actualizado" });
        } else {
            // Creating new admin
            const newAdminData: NewAdmin = {
                name: formData.name,
                user: formData.user,
                password: formData.password,
            };
            await addAdmin(newAdminData);
            toast({ title: "Administrador Creado" });
        }
      onSuccess();
    } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
        setError(errorMessage);
        toast({ variant: "destructive", title: "Error", description: errorMessage });
    } finally {
        setLoading(false);
    }
  };
  
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  return (
      <form onSubmit={handleSubmit} className="grid gap-6 mt-4">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-2">
            <Label htmlFor="name">Nombre Completo</Label>
            <Input id="name" name="name" value={formData.name} onChange={handleInputChange} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="user">Usuario</Label>
            <Input id="user" name="user" value={formData.user} onChange={handleInputChange} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">{admin ? "Nueva Contraseña (opcional)" : "Contraseña"}</Label>
            <Input id="password" name="password" type="password" placeholder={admin ? "Dejar en blanco para no cambiar" : ""} onChange={handleInputChange}/>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
            <Input id="confirmPassword" name="confirmPassword" type="password" onChange={handleInputChange} />
          </div>
          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {admin ? 'Actualizar Administrador' : 'Guardar Administrador'}
            </Button>
          </div>
      </form>
  );
}
