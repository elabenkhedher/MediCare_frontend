'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import {
    Package,
    Plus,
    Search,
    AlertTriangle,
    ArrowUp,
    ArrowDown,
    Save,
    ArrowLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { stockService, supplierService } from '@/services/finance.service';
import type { Stock, StockType, StockMovementType, SupplierListItem } from '@/types/finance.types';

// Format currency
const formatCurrency = (value: number | string) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return num.toFixed(2) + ' DT';
};

// Stock type options
const stockTypes: { key: StockType; label: string }[] = [
    { key: 'medication', label: 'Médicament' },
    { key: 'equipment', label: 'Équipement' },
    { key: 'consumable', label: 'Consommable' },
];

export default function StockPage() {
    const [stockItems, setStockItems] = useState<Stock[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [showLowStock, setShowLowStock] = useState(false);

    // Movement modal
    const [isMovementOpen, setIsMovementOpen] = useState(false);
    const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
    const [movementType, setMovementType] = useState<StockMovementType>('in');
    const [movementQty, setMovementQty] = useState('');
    const [movementReason, setMovementReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // New stock modal
    const [isNewOpen, setIsNewOpen] = useState(false);
    const [newStockData, setNewStockData] = useState({
        name: '',
        type: 'medication' as StockType,
        quantity: 0,
        unit: 'unité',
        alert_threshold: 10,
        unit_price: '',
        supplier: undefined as number | undefined,
        expiration_date: '',
    });

    useEffect(() => {
        fetchData();
    }, [typeFilter, showLowStock]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [stockData, suppliersData] = await Promise.all([
                stockService.getAll(typeFilter !== 'all' ? typeFilter : undefined, showLowStock),
                supplierService.getAll(),
            ]);
            setStockItems(stockData.results || []);
            setSuppliers(suppliersData.results || []);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenMovement = (stock: Stock, type: StockMovementType) => {
        setSelectedStock(stock);
        setMovementType(type);
        setMovementQty('');
        setMovementReason('');
        setIsMovementOpen(true);
    };

    const handleSubmitMovement = async () => {
        if (!selectedStock) return;

        try {
            setSubmitting(true);
            await stockService.createMovement({
                stock: selectedStock.id,
                type: movementType,
                quantity: parseInt(movementQty),
                reason: movementReason,
            });
            setIsMovementOpen(false);
            fetchData();
        } catch (err) {
            console.error('Failed to create movement:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleOpenNewStock = () => {
        setNewStockData({
            name: '',
            type: 'medication',
            quantity: 0,
            unit: 'unité',
            alert_threshold: 10,
            unit_price: '',
            supplier: undefined,
            expiration_date: '',
        });
        setIsNewOpen(true);
    };

    const handleSubmitNewStock = async () => {
        try {
            setSubmitting(true);
            await stockService.create({
                name: newStockData.name,
                type: newStockData.type,
                quantity: newStockData.quantity,
                unit: newStockData.unit,
                alert_threshold: newStockData.alert_threshold,
                unit_price: newStockData.unit_price,
                supplier: newStockData.supplier,
                expiration_date: newStockData.expiration_date || undefined,
                is_active: true,
            });
            setIsNewOpen(false);
            fetchData();
        } catch (err) {
            console.error('Failed to create stock item:', err);
        } finally {
            setSubmitting(false);
        }
    };

    // Filter stock items
    const filteredStock = stockItems.filter((item) => {
        if (!searchQuery) return true;
        return item.name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    // Count low stock items
    const lowStockCount = stockItems.filter(item => item.is_low_stock).length;

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-16 w-full" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-40" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
                <div className="flex items-center gap-6">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.history.back()}
                        className="h-12 w-12 rounded-2xl hover:bg-primary/10 transition-all active:scale-90"
                    >
                        <ArrowLeft className="h-7 w-7" />
                    </Button>
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                            Gestion du <span className="text-primary">Stock</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-1">Inventaire médical, réapprovisionnement et traçabilité.</p>
                    </div>
                </div>
                <Button
                    onClick={handleOpenNewStock}
                    className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest"
                >
                    <Plus className="h-5 w-5" />
                    Nouvel Article
                </Button>
            </div>

            {/* Alert Card */}
            {lowStockCount > 0 && (
                <div className="relative group animate-in slide-in-from-top-4">
                    <div className="absolute inset-0 bg-amber-400 blur-2xl opacity-10 rounded-3xl" />
                    <Card className="relative glass border-none shadow-xl bg-amber-50/50 dark:bg-amber-950/20 rounded-[2rem] overflow-hidden">
                        <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
                        <CardContent className="flex flex-col md:flex-row items-center gap-6 p-8">
                            <div className="h-14 w-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shadow-inner">
                                <AlertTriangle className="h-7 w-7" />
                            </div>
                            <div className="flex-1 text-center md:text-left">
                                <p className="text-xl font-black text-amber-900 dark:text-amber-100 uppercase tracking-tighter">
                                    {lowStockCount} Alerte{lowStockCount > 1 ? 's' : ''} de Stock Critique
                                </p>
                                <p className="text-sm font-bold text-amber-700/70 dark:text-amber-400/70 italic">
                                    Plusieurs articles ont franchi le seuil d'alerte configuré.
                                </p>
                            </div>
                            <Button
                                size="lg"
                                className="rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black uppercase tracking-widest text-[10px] h-11 px-8 shadow-lg shadow-amber-500/20"
                                onClick={() => setShowLowStock(!showLowStock)}
                            >
                                {showLowStock ? 'Voir Tout' : 'Filtrer les Alertes'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Filters */}
            <Card className="glass border-none shadow-2xl rounded-3xl animate-in delay-200">
                <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60" />
                            <Input
                                className="pl-12 h-14 rounded-2xl bg-white/50 border-border/50 shadow-inner font-medium text-lg focus:bg-white transition-all"
                                placeholder="Chercher une référence ou une molécule..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-full md:w-64 h-14 rounded-2xl bg-white/50 border-border/50 font-black uppercase tracking-widest text-[10px]">
                                <SelectValue placeholder="Catégorie" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl">
                                <SelectItem value="all" className="rounded-lg">Toutes les catégories</SelectItem>
                                {stockTypes.map((type) => (
                                    <SelectItem key={type.key} value={type.key} className="rounded-lg">{type.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Stock Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in delay-300">
                {filteredStock.map((item) => {
                    const stockLevel = item.alert_threshold > 0
                        ? Math.min((item.quantity / item.alert_threshold) * 100, 100)
                        : 100;

                    return (
                        <Card
                            key={item.id}
                            className={cn(
                                "glass border-none shadow-xl rounded-[2.5rem] overflow-hidden transition-all hover:shadow-2xl hover:bg-white/80 hover:-translate-y-1 group",
                                item.is_low_stock && "ring-2 ring-amber-500/50 shadow-amber-500/10"
                            )}
                        >
                            <CardContent className="p-8 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1.5">
                                        <h3 className="text-xl font-black text-foreground flex items-center gap-2 tracking-tight group-hover:text-primary transition-colors">
                                            {item.name}
                                        </h3>
                                        <Badge className="bg-primary/10 text-primary border-none text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg">
                                            {item.type_display}
                                        </Badge>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-black tabular-nums group-hover:scale-110 transition-transform origin-right">
                                            {item.quantity}
                                        </p>
                                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                                            {item.unit}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-end px-1">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Niveau de réserve</span>
                                        <span className={cn(
                                            "text-[10px] font-black uppercase tracking-widest",
                                            item.is_low_stock ? "text-amber-600" : "text-emerald-600"
                                        )}>
                                            {item.quantity} / {item.alert_threshold}
                                        </span>
                                    </div>
                                    <Progress
                                        value={stockLevel}
                                        className={cn(
                                            "h-3 rounded-full bg-muted/30 overflow-hidden",
                                            item.is_low_stock ? "[&>div]:bg-amber-500" : "[&>div]:bg-primary"
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4 py-4 border-y border-border/10">
                                    <div>
                                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1 italic">Valeur Totale</p>
                                        <p className="font-bold text-sm tabular-nums">{formatCurrency(item.total_value)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1 italic">Seuil Alerte</p>
                                        <p className="font-bold text-sm tabular-nums text-rose-500">{item.alert_threshold} {item.unit}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        variant="outline"
                                        className="h-12 rounded-2xl border-emerald-100 bg-emerald-50/50 text-emerald-700 font-black uppercase tracking-widest text-[9px] gap-2 transition-all hover:bg-emerald-500 hover:text-white active:scale-95"
                                        onClick={() => handleOpenMovement(item, 'in')}
                                    >
                                        <ArrowUp className="h-4 w-4" />
                                        Entrée
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="h-12 rounded-2xl border-rose-100 bg-rose-50/50 text-rose-700 font-black uppercase tracking-widest text-[9px] gap-2 transition-all hover:bg-rose-500 hover:text-white active:scale-95"
                                        onClick={() => handleOpenMovement(item, 'out')}
                                    >
                                        <ArrowDown className="h-4 w-4" />
                                        Sortie
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}

                {filteredStock.length === 0 && (
                    <div className="col-span-full py-32 text-center text-muted-foreground italic border-2 border-dashed border-border/20 rounded-[2.5rem] bg-muted/5">
                        <Package className="h-16 w-16 mx-auto mb-4 opacity-5" />
                        <p className="font-bold">Aucune ressource répertoriée dans cette catégorie.</p>
                    </div>
                )}
            </div>

            {filteredStock.length === 0 && (
                <Card>
                    <CardContent className="text-center py-8 text-muted-foreground">
                        Aucun article en stock
                    </CardContent>
                </Card>
            )}

            {/* Movement Modal */}
            <Dialog open={isMovementOpen} onOpenChange={setIsMovementOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            {movementType === 'in' ? (
                                <>
                                    <ArrowUp className="h-5 w-5 text-green-500" />
                                    Entrée de Stock
                                </>
                            ) : (
                                <>
                                    <ArrowDown className="h-5 w-5 text-red-500" />
                                    Sortie de Stock
                                </>
                            )}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedStock?.name}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedStock && (
                        <div className="space-y-4">
                            <div className="p-3 bg-muted rounded-lg">
                                <p className="font-medium">{selectedStock.name}</p>
                                <p className="text-sm text-muted-foreground">
                                    Stock actuel: {selectedStock.quantity} {selectedStock.unit}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label>Quantité</Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        placeholder="0"
                                        value={movementQty}
                                        onChange={(e) => setMovementQty(e.target.value)}
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                        {selectedStock.unit}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Motif (optionnel)</Label>
                                <Input
                                    placeholder="Raison du mouvement..."
                                    value={movementReason}
                                    onChange={(e) => setMovementReason(e.target.value)}
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsMovementOpen(false)}>
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSubmitMovement}
                            disabled={!movementQty || parseInt(movementQty) <= 0 || submitting}
                            className={movementType === 'in' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'}
                        >
                            {submitting ? 'En cours...' : 'Confirmer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* New Stock Modal */}
            <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
                <DialogContent className="max-w-2xl glass border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-gradient-to-br from-primary/10 via-transparent to-transparent p-10 pb-6 border-b border-border/10">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-4 text-3xl font-black text-foreground tracking-tighter">
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shadow-inner">
                                    <Package className="h-7 w-7" />
                                </div>
                                Référencement Article
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground font-medium italic text-base mt-2">
                                Ajout d'une nouvelle ressource médicale ou consommable à l'inventaire.
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                        <div className="space-y-3">
                            <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Désignation de l'Article *</Label>
                            <Input
                                className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold text-lg px-6"
                                placeholder="Nom du produit ou matériel..."
                                value={newStockData.name}
                                onChange={(e) => setNewStockData({ ...newStockData, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Catégorie de Ressource *</Label>
                                <Select
                                    value={newStockData.type}
                                    onValueChange={(v) => setNewStockData({ ...newStockData, type: v as StockType })}
                                >
                                    <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-border/50 font-black uppercase tracking-widest text-[10px] px-6">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                                        {stockTypes.map((type) => (
                                            <SelectItem key={type.key} value={type.key} className="rounded-xl font-bold">
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Unité de Mesure</Label>
                                <Input
                                    className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold text-lg px-6"
                                    placeholder="ex: Boîte, ML, Pièce..."
                                    value={newStockData.unit}
                                    onChange={(e) => setNewStockData({ ...newStockData, unit: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Quantité Initiale</Label>
                                <Input
                                    type="number"
                                    className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-black text-lg px-6"
                                    min="0"
                                    value={newStockData.quantity}
                                    onChange={(e) => setNewStockData({ ...newStockData, quantity: parseInt(e.target.value) || 0 })}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Seuil d'Alerte Critique</Label>
                                <Input
                                    type="number"
                                    className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-black text-lg px-6 text-rose-500"
                                    min="0"
                                    value={newStockData.alert_threshold}
                                    onChange={(e) => setNewStockData({ ...newStockData, alert_threshold: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Prix Unitaire (Achat) *</Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        step="0.01"
                                        className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-black text-lg px-6 pr-12"
                                        placeholder="0.00"
                                        value={newStockData.unit_price}
                                        onChange={(e) => setNewStockData({ ...newStockData, unit_price: e.target.value })}
                                    />
                                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-muted-foreground/40 text-xs">DT</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Source / Fournisseur</Label>
                                <Select
                                    value={newStockData.supplier ? String(newStockData.supplier) : 'none'}
                                    onValueChange={(v) => setNewStockData({ ...newStockData, supplier: v !== 'none' ? parseInt(v) : undefined })}
                                >
                                    <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-border/50 font-black uppercase tracking-widest text-[10px] px-6">
                                        <SelectValue placeholder="Sélectionner" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                                        <SelectItem value="none" className="rounded-xl font-bold">Aucun fournisseur</SelectItem>
                                        {suppliers.map((sup) => (
                                            <SelectItem key={sup.id} value={String(sup.id)} className="rounded-xl font-bold">
                                                {sup.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Date d'Expiration (Péremption)</Label>
                            <Input
                                type="date"
                                className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold px-6"
                                value={newStockData.expiration_date}
                                onChange={(e) => setNewStockData({ ...newStockData, expiration_date: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="p-10 bg-muted/20 border-t border-border/10 flex gap-4">
                        <Button
                            variant="ghost"
                            onClick={() => setIsNewOpen(false)}
                            className="h-14 flex-1 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white transition-all"
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSubmitNewStock}
                            disabled={!newStockData.name || !newStockData.unit_price || submitting}
                            className="h-14 flex-[2] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 font-black uppercase tracking-widest text-xs"
                        >
                            {submitting ? 'Traitement...' : 'Enregistrer l\'Article'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
