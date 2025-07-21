
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Check, ChevronsUpDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createCustomerAndAssignCard } from "@/services/customerService";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { getUnassignedCardsByBusiness, findCardByCodeAndBusiness, type LoyaltyCard } from "@/services/loyaltyCardService";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";


interface RegistrarClienteFormProps {
  businessId: string;
  preselectedCardCode?: string; 
  onSuccess: () => void;
}

export default function RegistrarClienteForm({ businessId, preselectedCardCode, onSuccess }: RegistrarClienteFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [availableCards, setAvailableCards] = useState<LoyaltyCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  
  const [cardCode, setCardCode] = useState(preselectedCardCode || "");
  const [openCombobox, setOpenCombobox] = useState(false);

  useEffect(() => {
    if (preselectedCardCode) {
        setCardCode(preselectedCardCode);
    } else {
        const fetchCards = async () => {
            setLoadingCards(true);
            try {
                const cards = await getUnassignedCardsByBusiness(businessId);
                setAvailableCards(cards);
            } catch (err) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las tarjetas disponibles.' });
            } finally {
                setLoadingCards(false);
            }
        };
        fetchCards();
    }
  }, [businessId, preselectedCardCode, toast]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!cardCode) {
        setError("Por favor, selecciona o ingresa un código de tarjeta para asignar.");
        return;
    }

    setLoading(true);

    try {
        const card = await findCardByCodeAndBusiness(cardCode, businessId);
        if (!card || card.status !== 'Unassigned') {
            setError("El código de tarjeta ingresado no es válido, no pertenece a este negocio o ya está asignado.");
            setLoading(false);
            return;
        }

        const formData = new FormData(event.currentTarget);
        const data = Object.fromEntries(formData.entries());

        await createCustomerAndAssignCard({
            fullName: data.fullName as string,
            phone: data.phone as string,
            cardId: card.id,
        });
        
        toast({
            title: "Cliente Registrado",
            description: `${data.fullName} ha sido registrado y se le ha asignado la tarjeta ${card.code}.`,
        });
        
        onSuccess();

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Ocurrió un error inesperado.";
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Error al registrar",
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-6">
        {error && (
            <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        <div className="grid gap-2">
            <Label htmlFor="fullName">Nombre Completo del Cliente</Label>
            <Input id="fullName" name="fullName" placeholder="Ej: Maria Lopez" required />
        </div>
        <div className="grid gap-2">
            <Label htmlFor="phone">Número de Celular</Label>
            <Input id="phone" name="phone" type="tel" placeholder="Ej: 55 1234 5678" required />
        </div>
        
        <div className="grid gap-2">
            <Label htmlFor="cardCode">Tarjeta a Asignar</Label>
            {preselectedCardCode ? (
                <Input value={preselectedCardCode} disabled className="font-mono" />
            ) : (
                <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                    <PopoverTrigger asChild>
                         <div className="relative">
                            <Input
                                id="cardCode"
                                name="cardCode"
                                value={cardCode}
                                onChange={(e) => setCardCode(e.target.value)}
                                placeholder="Escribe o selecciona un código..."
                                className="font-mono pr-8"
                                disabled={loadingCards}
                                required
                            />
                            <ChevronsUpDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                        <Command>
                            <CommandInput placeholder="Buscar código..." />
                            <CommandList>
                                <CommandEmpty>No hay tarjetas disponibles.</CommandEmpty>
                                <CommandGroup>
                                    {availableCards.map((card) => (
                                    <CommandItem
                                        key={card.id}
                                        value={card.code}
                                        onSelect={(currentValue) => {
                                            setCardCode(currentValue === cardCode ? "" : currentValue);
                                            setOpenCombobox(false);
                                        }}
                                        className="font-mono"
                                    >
                                        <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            cardCode === card.code ? "opacity-100" : "opacity-0"
                                        )}
                                        />
                                        {card.code}
                                    </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            )}
        </div>

        <div className="flex justify-end pt-4">
            <Button type="submit" disabled={loading || loadingCards}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cliente
            </Button>
        </div>
    </form>
  );
}
