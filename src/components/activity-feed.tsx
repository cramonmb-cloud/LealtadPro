
"use client";

import { Loader2, Star, Footprints, Gift, Calendar, Building, User } from "lucide-react";
import type { EnrichedTransaction } from "@/services/customerService";
import { Badge } from "@/components/ui/badge";

interface ActivityFeedProps {
    transactions: EnrichedTransaction[];
    loading: boolean;
}

const renderActivityTitle = (tx: EnrichedTransaction) => {
    switch (tx.type) {
        case 'points':
            return `acumuló ${tx.pointsAdded} puntos.`;
        case 'visit':
            return `registró ${tx.visitsAdded} visita(s).`;
        case 'redemption':
            return `canjeó: ${tx.rewardName || 'una recompensa'}.`;
        default:
            return 'realizó una actividad.';
    }
}

const renderActivityDetails = (tx: EnrichedTransaction) => {
    switch (tx.type) {
        case 'points':
            return (
                <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-200">
                    <Star className="h-3 w-3 mr-1 text-yellow-500" />
                    +{tx.pointsAdded?.toLocaleString() || 0}
                </Badge>
            );
        case 'visit':
             return (
                <Badge variant="secondary">
                    <Footprints className="h-3 w-3 mr-1" />
                    +{tx.visitsAdded?.toLocaleString() || 0}
                </Badge>
            );
        case 'redemption':
             return (
                <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-200">
                    <Gift className="h-3 w-3 mr-1" />
                    -{(tx.pointsSpent || tx.visitsSpent)?.toLocaleString() || 0}
                </Badge>
            );
        default:
            return null;
    }
}


export function ActivityFeed({ transactions, loading }: ActivityFeedProps) {
    if (loading) {
        return (
            <div className="flex items-center justify-center h-24">
                <Loader2 className="h-6 w-6 animate-spin mr-2" /> Cargando actividad...
            </div>
        );
    }
    
    if (transactions.length === 0) {
        return (
            <p className="text-center text-muted-foreground h-24 flex items-center justify-center">
                No hay actividad reciente para mostrar.
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-muted rounded-full">
                            <Building className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-semibold">{tx.businessName}</p>
                            <p className="text-sm text-muted-foreground">
                                <span className="font-medium text-foreground">{tx.customerName}</span> {renderActivityTitle(tx)}
                            </p>
                             <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                                <Calendar className="h-3 w-3" />
                                {tx.timestamp.toLocaleString()}
                             </p>
                        </div>
                    </div>
                    <div className="text-right">
                        {renderActivityDetails(tx)}
                    </div>
                </div>
            ))}
        </div>
    );
}

