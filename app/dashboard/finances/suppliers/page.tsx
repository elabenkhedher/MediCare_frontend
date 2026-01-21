'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import {
    Users,
    Plus,
    Search,
    Edit,
    Trash2,
    Star
} from 'lucide-react';
import { supplierService } from '@/services/finance.service';
import type { Supplier, SupplierListItem, CreateSupplierDto, SupplierType } from '@/types/finance.types';

// Supplier type options
const supplierTypes: { key: SupplierType; label: string }[] = [
    { key: 'medical_equipment', label: 'Équipement médical' },
    { key: 'pharmaceutical', label: 'Pharmaceutique' },
    { key: 'bank', label: 'Banque' },
    { key: 'insurance', label: 'Assurance' },
    { key: 'other', label: 'Autre' },
];

// Rating stars component
function RatingStars({ rating, onChange }: { rating: number; onChange?: (rating: number) => void }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    onClick={() => onChange?.(star)}
                    className={`${onChange ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
                    disabled={!onChange}
                >
                    <Star
                        className={`h-4 w-4 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                    />
                </button>
            ))}
        </div>
    );
}

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState<SupplierListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal state
    const [isOpen, setIsOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<CreateSupplierDto>({
        name: '',
        type: 'other',
        email: '',
        phone: '',
        address: '',
        reliability_score: 3,
        notes: '',
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            setLoading(true);
            const data = await supplierService.getAll();
            setSuppliers(data.results || []);
        } catch (err) {
            console.error('Failed to load suppliers:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAdd = () => {
        setEditingId(null);
        setFormData({
            name: '',
            type: 'other',
            email: '',
            phone: '',
            address: '',
            reliability_score: 3,
            notes: '',
        });
        setIsOpen(true);
    };

    const handleOpenEdit = async (id: number) => {
        try {
            const supplier = await supplierService.getById(id);
            setEditingId(id);
            setFormData({
                name: supplier.name,
                type: supplier.type,
                email: supplier.email,
                phone: supplier.phone,
                address: supplier.address,
                reliability_score: supplier.reliability_score,
                notes: supplier.notes,
            });
            setIsOpen(true);
        } catch (err) {
            console.error('Failed to load supplier:', err);
        }
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            if (editingId) {
                await supplierService.update(editingId, formData);
            } else {
                await supplierService.create(formData);
            }
            setIsOpen(false);
            fetchSuppliers();
        } catch (err) {
            console.error('Failed to save supplier:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur ?')) return;
        try {
            await supplierService.delete(id);
            fetchSuppliers();
        } catch (err) {
            console.error('Failed to delete supplier:', err);
        }
    };

    // Filter suppliers
    const filteredSuppliers = suppliers.filter((supplier) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return supplier.name.toLowerCase().includes(query);
    });

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Users className="h-7 w-7 text-blue-500" />
                    Gestion des Fournisseurs
                </h1>
                <Button onClick={handleOpenAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouveau Fournisseur
                </Button>
            </div>

            {/* Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            className="pl-10"
                            placeholder="Rechercher un fournisseur..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Suppliers Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>NOM</TableHead>
                                <TableHead>TYPE</TableHead>
                                <TableHead>NOTE</TableHead>
                                <TableHead>STATUT</TableHead>
                                <TableHead className="text-right">ACTIONS</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredSuppliers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        Aucun fournisseur trouvé
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredSuppliers.map((supplier) => (
                                    <TableRow key={supplier.id}>
                                        <TableCell className="font-medium">{supplier.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{supplier.type_display}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <RatingStars rating={supplier.reliability_score} />
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={supplier.is_active ? 'default' : 'secondary'}>
                                                {supplier.is_active ? 'Actif' : 'Inactif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex gap-2 justify-end">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleOpenEdit(supplier.id)}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleDelete(supplier.id)}
                                                >
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Add/Edit Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            {editingId ? 'Modifier le Fournisseur' : 'Nouveau Fournisseur'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingId ? 'Modifier les informations du fournisseur' : 'Ajouter un nouveau fournisseur'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                        <div className="space-y-2">
                            <Label>Nom *</Label>
                            <Input
                                placeholder="Nom du fournisseur"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v) => setFormData({ ...formData, type: v as SupplierType })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {supplierTypes.map((type) => (
                                            <SelectItem key={type.key} value={type.key}>
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Note</Label>
                                <div className="pt-2">
                                    <RatingStars
                                        rating={formData.reliability_score || 3}
                                        onChange={(r) => setFormData({ ...formData, reliability_score: r })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    placeholder="email@exemple.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Téléphone</Label>
                                <Input
                                    placeholder="+216 XX XXX XXX"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Adresse</Label>
                            <Textarea
                                placeholder="Adresse complète..."
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                rows={2}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Notes</Label>
                            <Textarea
                                placeholder="Notes supplémentaires..."
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                rows={2}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsOpen(false)}>
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={!formData.name || submitting}
                        >
                            {submitting ? 'Enregistrement...' : (editingId ? 'Mettre à jour' : 'Créer')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
