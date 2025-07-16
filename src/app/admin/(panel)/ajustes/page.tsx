
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/hooks/use-theme";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

// Using hex codes for inline styles to avoid Tailwind class purging and theme conflicts.
const themes = [
  { name: "light", label: "Claro (Default)", bg: "#F3F4F6", primary: "#8B5CF6" },
  { name: "dark", label: "Oscuro", bg: "#111827", primary: "#A78BFA" },
  { name: "ocean", label: "Océano", bg: "#EFF6FF", primary: "#3B82F6" },
  { name: "forest", label: "Bosque", bg: "#ECFDF5", primary: "#10B981" },
  { name: "sunset", label: "Atardecer", bg: "#FFF7ED", primary: "#EF4444" },
  { name: "desert", label: "Desierto", bg: "#FFFBEB", primary: "#EA580C" },
  { name: "neon", label: "Neón", bg: "#030712", primary: "#22D3EE" },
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
                  <div className="w-full rounded-md p-4" style={{ backgroundColor: t.bg }}>
                    <div className="flex items-center gap-2">
                       <div className="h-6 w-6 rounded-full" style={{ backgroundColor: t.primary }} />
                       <div className="h-4 w-12 rounded-full opacity-70" style={{ backgroundColor: t.primary }} />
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
