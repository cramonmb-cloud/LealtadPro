
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const themes = [
  { name: "light", label: "Claro (Default)", bg: "bg-gray-100", primary: "bg-violet-500" },
  { name: "dark", label: "Oscuro", bg: "bg-gray-900", primary: "bg-violet-400" },
  { name: "ocean", label: "Océano", bg: "bg-blue-50", primary: "bg-blue-500" },
  { name: "forest", label: "Bosque", bg: "bg-emerald-50", primary: "bg-emerald-600" },
  { name: "sunset", label: "Atardecer", bg: "bg-orange-50", primary: "bg-red-500" },
  { name: "desert", label: "Desierto", bg: "bg-amber-100", primary: "bg-orange-600" },
  { name: "neon", label: "Neón", bg: "bg-gray-950", primary: "bg-cyan-400" },
];

export default function AjustesPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null; // or a loading skeleton
  }

  return (
    <main className="flex-grow p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Ajustes Generales</h2>
          <p className="text-muted-foreground">
            Personaliza la apariencia de la plataforma.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tema de Color</CardTitle>
          <CardDescription>
            Selecciona la paleta de colores que se aplicará a toda la aplicación, incluyendo los paneles de clientes y las páginas de inicio de sesión.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {themes.map((t) => (
              <div key={t.name}>
                <button
                  onClick={() => setTheme(t.name)}
                  className={cn(
                    "w-full rounded-lg border-2 p-1 transition-all",
                    theme === t.name ? "border-primary" : "border-transparent"
                  )}
                >
                  <div className={cn("w-full rounded-md p-4", t.bg)}>
                    <div className="flex items-center gap-2">
                       <div className={cn("h-6 w-6 rounded-full", t.primary)} />
                       <div className={cn("h-4 w-12 rounded-full", t.primary, "opacity-70")} />
                    </div>
                  </div>
                </button>
                 <div className="mt-2 flex items-center justify-center font-medium text-sm">
                    {theme === t.name && <Check className="w-4 h-4 mr-1 text-primary"/>}
                    {t.label}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
