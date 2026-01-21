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
    Save
} from 'lucide-react';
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
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Package className="h-7 w-7 text-green-500" />
                    Gestion du Stock
                </h1>
                <Button onClick={handleOpenNewStock}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvel Article
                </Button>
            </div>

            {/* Alert Card */}
            {lowStockCount > 0 && (
                <Card className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
                    <CardContent className="flex flex-row items-center gap-3 pt-6">
                        <AlertTriangle className="h-6 w-6 text-amber-500" />
                        <div>
                            <p className="font-semibold text-amber-700 dark:text-amber-300">
                                {lowStockCount} article(s) en stock faible
                            </p>
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                                Ces articles nécessitent un réapprovisionnement
                            </p>
                        </div>
                        <Button
                            size="sm"
                            variant="outline"
                            className="ml-auto"
                            onClick={() => setShowLowStock(!showLowStock)}
                        >
                            {showLowStock ? 'Voir tout' : 'Afficher uniquement'}
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                className="pl-10"
                                placeholder="Rechercher un article..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-full md:w-48">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous les types</SelectItem>
                                {stockTypes.map((type) => (
                                    <SelectItem key={type.key} value={type.key}>{type.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Stock Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStock.map((item) => {
                    const stockLevel = item.alert_threshold > 0
                        ? Math.min((item.quantity / item.alert_threshold) * 100, 100)
                        : 100;

                    return (
                        <Card
                            key={item.id}
                            className={item.is_low_stock ? 'border-2 border-amber-500' : ''}
                        >
                            <CardContent className="pt-6 space-y-3">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold flex items-center gap-2">
                                            {item.name}
                                            {item.is_low_stock && (
                                                <AlertTriangle className="h-4 w-4 text-amber-500" />
                                            )}
                                        </h3>
                                        <Badge variant="outline" className="mt-1">
                                            {item.type_display}
                                        </Badge>
                                    </div>
                                    <p className="text-xl font-bold">
                                        {item.quantity} <span className="text-sm font-normal text-muted-foreground">{item.unit}</span>
                                    </p>
                                </div>

                                <Progress
                                    value={stockLevel}
                                    className={`h-2 ${item.is_low_stock ? '[&>div]:bg-amber-500' : '[&>div]:bg-green-500'}`}
                                />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Seuil: {item.alert_threshold}</span>
                                    <span>Valeur: {formatCurrency(item.total_value)}</span>
                                </div>

                                <div className="flex gap-2 pt-2 border-t">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => handleOpenMovement(item, 'in')}
                                    >
                                        <ArrowUp className="h-4 w-4 mr-1 text-green-500" />
                                        Entrée
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => handleOpenMovement(item, 'out')}
                                    >
                                        <ArrowDown className="h-4 w-4 mr-1 text-red-500" />
                                        Sortie
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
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
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-green-500" />
                            Nouvel Article
                        </DialogTitle>
                        <DialogDescription>
                            Ajouter un nouveau article au stock
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-2">
                            <Label>Nom *</Label>
                            <Input
                                placeholder="Nom de l'article"
                                value={newStockData.name}
                                onChange={(e) => setNewStockData({ ...newStockData, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Type *</Label>
                                <Select
                                    value={newStockData.type}
                                    onValueChange={(v) => setNewStockData({ ...newStockData, type: v as StockType })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {stockTypes.map((type) => (
                                            <SelectItem key={type.key} value={type.key}>
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Unité</Label>
                                <Input
                                    placeholder="ex: boîte, pièce, ml"
                                    value={newStockData.unit}
                                    onChange={(e) => setNewStockData({ ...newStockData, unit: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Quantité initiale</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={newStockData.quantity}
                                    onChange={(e) => setNewStockData({ ...newStockData, quantity: parseInt(e.target.value) || 0 })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Seuil d'alerte</Label>
                                <Input
                                    type="number"
                                    min="0"
                                    value={newStockData.alert_threshold}
                                    onChange={(e) => setNewStockData({ ...newStockData, alert_threshold: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Prix unitaire *</Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        value={newStockData.unit_price}
                                        onChange={(e) => setNewStockData({ ...newStockData, unit_price: e.target.value })}
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">DT</span>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Fournisseur</Label>
                                <Select
                                    value={newStockData.supplier ? String(newStockData.supplier) : 'none'}
                                    onValueChange={(v) => setNewStockData({ ...newStockData, supplier: v !== 'none' ? parseInt(v) : undefined })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Aucun</SelectItem>
                                        {suppliers.map((sup) => (
                                            <SelectItem key={sup.id} value={String(sup.id)}>
                                                {sup.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Date d'expiration (optionnel)</Label>
                            <Input
                                type="date"
                                value={newStockData.expiration_date}
                                onChange={(e) => setNewStockData({ ...newStockData, expiration_date: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsNewOpen(false)}>
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSubmitNewStock}
                            disabled={!newStockData.name || !newStockData.unit_price || submitting}
                        >
                            <Save className="h-4 w-4 mr-2" />
                            {submitting ? 'Enregistrement...' : 'Enregistrer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
