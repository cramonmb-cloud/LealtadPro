
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, MoreHorizontal, Loader2, Edit, Trash2, Gift, Coffee, Utensils, Percent, Star, Footprints, AlertCircle, History, User, Calendar, Award } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Reward, RewardIcon } from "@/services/rewardService";
import { getRewardsByBusiness, addReward, updateReward, deleteReward } from "@/services/rewardService";
import { Badge } from "@/components/ui/badge";
import type { EnrichedTransaction } from "@/services/customerService";
import { getRedemptionTransactionsForBusiness } from "@/services/customerService";


const iconMap: { [key: string]: React.ElementType } = {
    Gift: Gift,
    Coffee: Coffee,
    Utensils: Utensils,
    Percent: Percent,
};


export default function RecompensasPage() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptionHistory, setRedemptionHistory] = useState<EnrichedTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [currentReward, setCurrentReward] = useState<Reward | null>(null);
  const [rewardToDelete, setRewardToDelete] = useState<Reward | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const [businessId, setBusinessId] = useState<string | null>(null);
  const { toast } = useToast();

   useEffect(() => {
    const session = localStorage.getItem('business-session');
    let id: string | null = null;
    if (session) {
      try {
        const parsed = JSON.parse(session);
        id = parsed.id;
        setBusinessId(id);
        setLogoUrl(parsed.logoUrl || null);
      } catch (error) {
        toast({ variant: "destructive", title: "Error de Sesión", description: "No se pudo leer la sesión del negocio." });
        return;
      }
    } else {
      toast({ variant: "destructive", title: "Error de Sesión", description: "No se encontró la sesión del negocio." });
      return;
    }

    if (!id) return;

    const fetchPageData = async () => {
      setLoading(true);
      setLoadingHistory(true);
      try {
        const rewardsDataPromise = getRewardsByBusiness(id as string);
        const historyDataPromise = getRedemptionTransactionsForBusiness(id as string);
        
        const [rewardsData, historyData] = await Promise.all([rewardsDataPromise, historyDataPromise]);

        setRewards(rewardsData);
        setRedemptionHistory(historyData);
      } catch (error) {
        console.error("Error fetching page data: ", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los datos de recompensas.",
        });
      } finally {
        setLoading(false);
        setLoadingHistory(false);
      }
    };

    fetchPageData();
  }, [toast]);

  const handleOpenModal = (mode: 'add' | 'edit', reward?: Reward) => {
    setModalMode(mode);
    setCurrentReward(mode === 'edit' ? reward || null : null);
    setIsModalOpen(true);
  };

  const handleDeleteConfirmed = async () => {
    if (!rewardToDelete || !businessId) return;
    try {
      await deleteReward(rewardToDelete.id);
      setRewards(rewards.filter(r => r.id !== rewardToDelete.id));
      toast({ title: "Recompensa Eliminada" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error al eliminar" });
    } finally {
      setRewardToDelete(null);
    }
  };

  return (
    <main className="flex-grow p-4 md:p-8 space-y-8">
      <div>
        <div className="flex items-center justify-between mb-6">
            <div>
            <h2 className="text-2xl font-bold">Gestión de Recompensas</h2>
            <p className="text-muted-foreground">Define los premios para tus clientes.</p>
            </div>
            <Button onClick={() => handleOpenModal('add')}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nueva Recompensa
            </Button>
        </div>

        <Card>
            <CardHeader>
            <CardTitle>Recompensas del Negocio</CardTitle>
            <CardDescription>
                Lista de todas las recompensas disponibles en tu programa.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Recompensa</TableHead>
                    <TableHead>Mecánica</TableHead>
                    <TableHead>Valor Requerido</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {loading ? (
                    <TableRow>
                    <TableCell colSpan={4} className="text-center h-24">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                    </TableCell>
                    </TableRow>
                ) : rewards.length === 0 ? (
                    <TableRow>
                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                        <AlertCircle className="mx-auto h-6 w-6 mb-2" />
                        No has creado ninguna recompensa todavía.
                    </TableCell>
                    </TableRow>
                ) : (
                    rewards.map((reward) => {
                    const Icon = iconMap[reward.icon];
                    return (
                        <TableRow key={reward.id}>
                        <TableCell className="font-medium flex items-center gap-3">
                            {reward.icon === 'Logo' ? (
                                logoUrl ? (
                                    <img src={logoUrl} alt="Logo" className="h-5 w-5 object-contain rounded-full border bg-white" />
                                ) : (
                                    <Award className="h-5 w-5 text-primary" />
                                )
                            ) : Icon ? (
                                <Icon className="h-5 w-5 text-primary" />
                            ) : (
                                <Gift className="h-5 w-5 text-primary" />
                            )}
                            {reward.name}
                        </TableCell>
                        <TableCell>
                            <Badge variant={reward.mechanic === 'points' ? 'default' : 'secondary'}>
                            {reward.mechanic === 'points' ? <Star className="mr-1.5 h-3 w-3" /> : <Footprints className="mr-1.5 h-3 w-3" />}
                            {reward.mechanic === 'points' ? 'Puntos' : 'Visitas'}
                            </Badge>
                        </TableCell>
                        <TableCell>{reward.value.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                            <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleOpenModal('edit', reward)}>
                                <Edit className="mr-2 h-4 w-4" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-red-600 focus:text-red-500" onClick={() => setRewardToDelete(reward)}>
                                <Trash2 className="mr-2 h-4 w-4" /> Eliminar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                        </TableRow>
                    );
                    })
                )}
                </TableBody>
            </Table>
            </CardContent>
        </Card>
      </div>
      
      <div>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5" />
                    Historial de Canjes
                </CardTitle>
                <CardDescription>
                    Aquí se muestran las últimas recompensas que tus clientes han canjeado.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Cliente</TableHead>
                            <TableHead>Recompensa Canjeada</TableHead>
                            <TableHead>Fecha del Canje</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loadingHistory ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : redemptionHistory.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                    Aún no se ha canjeado ninguna recompensa.
                                </TableCell>
                            </TableRow>
                        ) : (
                            redemptionHistory.map(tx => (
                                <TableRow key={tx.id}>
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <User className="h-4 w-4 text-muted-foreground" />
                                        {tx.customerName}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{tx.rewardName}</Badge>
                                    </TableCell>
                                    <TableCell className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="h-4 w-4"/>
                                        {tx.timestamp.toLocaleDateString()}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>

      <RewardFormModal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        mode={modalMode}
        reward={currentReward}
        businessId={businessId}
        onSuccess={(newOrUpdatedReward) => {
          if (modalMode === 'add') {
            setRewards([newOrUpdatedReward, ...rewards]);
          } else {
            setRewards(rewards.map(r => r.id === newOrUpdatedReward.id ? newOrUpdatedReward : r));
          }
          setIsModalOpen(false);
        }}
      />

      <AlertDialog open={!!rewardToDelete} onOpenChange={() => setRewardToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará la recompensa "{rewardToDelete?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirmed} className="bg-destructive hover:bg-destructive/90">
                Sí, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}


// Form Modal Component
interface RewardFormModalProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  mode: 'add' | 'edit';
  reward: Reward | null;
  businessId: string | null;
  onSuccess: (reward: Reward) => void;
}

function RewardFormModal({ isOpen, setIsOpen, mode, reward, businessId, onSuccess }: RewardFormModalProps) {
  const [formData, setFormData] = useState<Omit<Reward, 'id' | 'businessId'>>({
    name: '',
    description: '',
    mechanic: 'points',
    value: 0,
    icon: 'Gift',
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (mode === 'edit' && reward) {
      const { id, businessId, ...dataToEdit } = reward;
      setFormData(dataToEdit);
    } else {
      setFormData({ name: '', description: '', mechanic: 'points', value: 0, icon: 'Gift' });
    }
  }, [mode, reward, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessId) {
        toast({ variant: "destructive", title: "Error", description: "ID de negocio no encontrado." });
        return;
    }
    setLoading(true);

    try {
        let savedReward;
        if (mode === 'add') {
            savedReward = await addReward({ ...formData, businessId });
        } else if (reward) {
            savedReward = await updateReward(reward.id, formData);
        } else {
            throw new Error("No hay recompensa para actualizar.");
        }
        onSuccess(savedReward);
        toast({ title: `Recompensa ${mode === 'add' ? 'creada' : 'actualizada'}` });
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "No se pudo guardar la recompensa." });
    } finally {
        setLoading(false);
    }
  };

  const handleMechanicChange = (value: 'points' | 'visits') => {
      setFormData(prev => ({ ...prev, mechanic: value }));
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === 'add' ? 'Crear Nueva Recompensa' : 'Editar Recompensa'}</DialogTitle>
          <DialogDescription>
            Completa los detalles de la recompensa para tus clientes.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nombre de la Recompensa</Label>
            <Input id="name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea id="description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="grid gap-2">
             <Label>Ícono</Label>
              <Select value={formData.icon} onValueChange={(value) => setFormData({...formData, icon: value as RewardIcon})}>
                <SelectTrigger>
                    <SelectValue placeholder="Selecciona un ícono" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Gift"><div className="flex items-center gap-2"><Gift /> Regalo</div></SelectItem>
                    <SelectItem value="Coffee"><div className="flex items-center gap-2"><Coffee /> Café</div></SelectItem>
                    <SelectItem value="Utensils"><div className="flex items-center gap-2"><Utensils /> Comida</div></SelectItem>
                    <SelectItem value="Percent"><div className="flex items-center gap-2"><Percent /> Descuento</div></SelectItem>
                    <SelectItem value="Logo"><div className="flex items-center gap-2"><Award /> Logotipo</div></SelectItem>
                </SelectContent>
              </Select>
          </div>
          <div className="grid gap-2">
            <Label>Mecánica de la Recompensa</Label>
            <RadioGroup value={formData.mechanic} onValueChange={(value) => handleMechanicChange(value as 'points' | 'visits')}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="points" id="r-points" />
                <Label htmlFor="r-points">Por Puntos (acumulativo)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="visits" id="r-visits" />
                <Label htmlFor="r-visits">Por Visitas (conteo)</Label>
              </div>
            </RadioGroup>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="value">
              {formData.mechanic === 'points' ? 'Puntos Requeridos' : 'Visitas Requeridas'}
            </Label>
            <Input id="value" type="number" min="1" value={formData.value} onChange={e => setFormData({ ...formData, value: Number(e.target.value) })} required />
          </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar
          </Button>
        </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
