
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createCustomerAndAssignCard } from "@/services/customerService";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { getUnassignedCardsByBusiness, type LoyaltyCard } from "@/services/loyaltyCardService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";


interface RegistrarClienteFormProps {
  businessId: string;
  preselectedCardId?: string; // Optional: for assigning a specific card
  onSuccess: () => void;
}

export default function RegistrarClienteForm({ businessId, preselectedCardId, onSuccess }: RegistrarClienteFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [availableCards, setAvailableCards] = useState<LoyaltyCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [selectedCardId, setSelectedCardId] = useState<string | undefined>(preselectedCardId);

  useEffect(() => {
    // Only fetch cards if a card is not preselected
    if (!preselectedCardId) {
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
    } else {
        setLoadingCards(false);
    }
  }, [businessId, preselectedCardId, toast]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!selectedCardId) {
        setError("Por favor, selecciona una tarjeta para asignar.");
        return;
    }

    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      await createCustomerAndAssignCard({
        fullName: data.fullName as string,
        phone: data.phone as string,
        cardId: selectedCardId,
      });
      
      toast({
        title: "Cliente Registrado",
        description: `${data.fullName} ha sido registrado y se le ha asignado una tarjeta.`,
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
            <Label htmlFor="cardId">Tarjeta a Asignar</Label>
            {preselectedCardId ? (
                <Input value={preselectedCardId} disabled className="font-mono" />
            ) : (
                <Select
                    onValueChange={setSelectedCardId}
                    value={selectedCardId}
                    required
                    disabled={loadingCards}
                >
                    <SelectTrigger id="cardId">
                        <SelectValue placeholder={loadingCards ? "Cargando tarjetas..." : "Selecciona una tarjeta"} />
                    </SelectTrigger>
                    <SelectContent>
                        {availableCards.length > 0 ? (
                            availableCards.map(card => (
                                <SelectItem key={card.id} value={card.id}>
                                    <span className="font-mono">{card.code}</span>
                                </SelectItem>
                            ))
                        ) : (
                            <SelectItem value="no-cards" disabled>
                                No hay tarjetas sin asignar
                            </SelectItem>
                        )}
                    </SelectContent>
                </Select>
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
