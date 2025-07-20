
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { type Customer, updateCustomerDetailsAndCard } from '@/services/customerService';
import { getUnassignedCardsByBusiness, type LoyaltyCard } from '@/services/loyaltyCardService';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface EditarClienteFormProps {
    customer: Customer;
    businessId: string;
    onSuccess: () => void;
}

export default function EditarClienteForm({ customer, businessId, onSuccess }: EditarClienteFormProps) {
    const { toast } = useToast();
    const [fullName, setFullName] = useState(customer.fullName);
    const [phone, setPhone] = useState(customer.phone);
    const [newCardId, setNewCardId] = useState<string | undefined>(undefined);
    
    const [availableCards, setAvailableCards] = useState<LoyaltyCard[]>([]);
    const [loadingCards, setLoadingCards] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchAvailableCards = async () => {
            setLoadingCards(true);
            try {
                const cards = await getUnassignedCardsByBusiness(businessId);
                setAvailableCards(cards);
            } catch (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las tarjetas disponibles.' });
            } finally {
                setLoadingCards(false);
            }
        };
        fetchAvailableCards();
    }, [businessId, toast]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateCustomerDetailsAndCard(
                customer.id,
                customer.loyaltyCardId,
                { fullName, phone },
                newCardId
            );
            toast({ title: 'Cliente Actualizado', description: 'Los datos del cliente se han guardado correctamente.' });
            onSuccess();
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
            toast({ variant: 'destructive', title: 'Error', description: message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="space-y-2">
                <Label htmlFor="fullName">Nombre Completo</Label>
                <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="newCard">Reemplazar Tarjeta (Opcional)</Label>
                <Select onValueChange={setNewCardId} value={newCardId}>
                    <SelectTrigger disabled={loadingCards}>
                        <SelectValue placeholder={loadingCards ? "Cargando tarjetas..." : "Selecciona una nueva tarjeta"} />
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
                 <p className="text-xs text-muted-foreground">
                    Tarjeta actual: <span className="font-mono">{customer.loyaltyCardCode}</span>
                </p>
            </div>

            {newCardId && (
                <Alert variant="destructive">
                    <RefreshCw className="h-4 w-4"/>
                    <AlertTitle>¡Atención!</AlertTitle>
                    <AlertDescription>
                        Estás a punto de reemplazar la tarjeta del cliente. La tarjeta anterior quedará libre para ser usada por otra persona. Esta acción no se puede deshacer.
                    </AlertDescription>
                </Alert>
            )}

            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={saving || loadingCards}>
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Guardar Cambios
                </Button>
            </div>
        </form>
    );
}

    