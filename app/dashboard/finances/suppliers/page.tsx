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
    Star,
    ArrowLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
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
                            Gestion des <span className="text-primary">Fournisseurs</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-1">Réseau de partenaires, approvisionnements et contrats.</p>
                    </div>
                </div>
                <Button
                    onClick={handleOpenAdd}
                    className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest"
                >
                    <Plus className="h-5 w-5" />
                    Nouveau Fournisseur
                </Button>
            </div>

            {/* Search */}
            <Card className="glass border-none shadow-2xl rounded-3xl animate-in delay-200">
                <CardContent className="p-8">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60" />
                        <Input
                            className="pl-12 h-14 rounded-2xl bg-white/50 border-border/50 shadow-inner font-medium text-lg focus:bg-white transition-all"
                            placeholder="Rechercher un partenaire (Nom, Email)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Suppliers Table */}
            <Card className="glass border-none shadow-2xl animate-in delay-300 overflow-hidden rounded-[2.5rem]">
                <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-10">
                    <CardTitle className="flex items-center gap-4 text-2xl font-black text-foreground">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                            <Users className="h-6 w-6" />
                        </div>
                        Annuaire des Partenaires
                        <Badge className="bg-primary/10 text-primary border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
                            {filteredSuppliers.length} Entités
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow className="hover:bg-transparent border-border/50">
                                    <TableHead className="pl-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Nom de l'Etablissement</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Type de Service</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Score de Fiabilité</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Statut Coop.</TableHead>
                                    <TableHead className="text-right pr-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSuppliers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-32 text-muted-foreground italic font-medium border-2 border-dashed border-border/20 rounded-b-[2.5rem]">
                                            <Users className="h-12 w-12 mx-auto mb-4 opacity-5" />
                                            Aucun fournisseur répertorié pour le moment.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredSuppliers.map((supplier) => (
                                        <TableRow key={supplier.id} className="group border-border/40 hover:bg-primary/5 transition-all">
                                            <TableCell className="pl-10 py-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                                                        {supplier.name.split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    <span className="font-black text-foreground text-sm group-hover:text-primary transition-colors">{supplier.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className="bg-white/50 border-primary/10 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg">
                                                    {supplier.type_display}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="bg-white/40 border border-white/60 px-3 py-1 rounded-xl shadow-sm inline-flex">
                                                    <RatingStars rating={supplier.reliability_score} />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={cn(
                                                    "px-2.5 h-6 text-[9px] uppercase font-black tracking-widest rounded-xl border-none shadow-sm",
                                                    supplier.is_active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"
                                                )}>
                                                    {supplier.is_active ? 'Contrat Actif' : 'Partenariat Clôturé'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right pr-10">
                                                <div className="flex gap-2 justify-end">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-10 w-10 rounded-xl hover:bg-primary hover:text-white transition-all active:scale-90"
                                                        onClick={() => handleOpenEdit(supplier.id)}
                                                    >
                                                        <Edit className="h-5 w-5" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-10 w-10 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-90"
                                                        onClick={() => handleDelete(supplier.id)}
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Add/Edit Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-2xl glass border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-gradient-to-br from-primary/10 via-transparent to-transparent p-10 pb-6 border-b border-border/10">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-4 text-3xl font-black text-foreground tracking-tighter">
                                <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shadow-inner">
                                    <Users className="h-7 w-7" />
                                </div>
                                {editingId ? 'Modifier le Partenaire' : 'Nouveau Partenaire'}
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground font-medium italic text-base mt-2">
                                {editingId ? 'Mise à jour des informations contractuelles et de contact.' : 'Enregistrement d\'un nouveau maillon de la chaîne d\'approvisionnement.'}
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Dénomination Sociale *</Label>
                                <Input
                                    className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold text-lg px-6"
                                    placeholder="Nom de l'entreprise..."
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Type de Partenariat</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(v) => setFormData({ ...formData, type: v as SupplierType })}
                                >
                                    <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-border/50 font-black uppercase tracking-widest text-[10px] px-6">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                                        {supplierTypes.map((type) => (
                                            <SelectItem key={type.key} value={type.key} className="rounded-xl font-bold">
                                                {type.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Indice de Fiabilité</Label>
                                <div className="h-14 flex items-center px-6 rounded-2xl bg-muted/20 border border-dashed border-border/50">
                                    <RatingStars
                                        rating={formData.reliability_score || 3}
                                        onChange={(r) => setFormData({ ...formData, reliability_score: r })}
                                    />
                                    <span className="ml-auto font-black text-primary text-xs tracking-widest uppercase">{formData.reliability_score}/5</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Ligne Directe</Label>
                                <Input
                                    className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold text-lg px-6"
                                    placeholder="+216 XX XXX XXX"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Adresse Courriel Centrale</Label>
                            <Input
                                type="email"
                                className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold text-lg px-6"
                                placeholder="contact@fournisseur.tn"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Siège Social & Adresse</Label>
                                <Textarea
                                    className="min-h-[100px] rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-medium text-sm px-6 py-4 resize-none"
                                    placeholder="Localisation complète du siège..."
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Notes Internes & Mémos</Label>
                                <Textarea
                                    className="min-h-[100px] rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-medium text-sm px-6 py-4 resize-none"
                                    placeholder="Observations particulières..."
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-10 bg-muted/20 border-t border-border/10 flex gap-4">
                        <Button
                            variant="ghost"
                            onClick={() => setIsOpen(false)}
                            className="h-14 flex-1 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white transition-all"
                        >
                            Abandonner
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={!formData.name || submitting}
                            className="h-14 flex-[2] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 font-black uppercase tracking-widest text-xs"
                        >
                            {submitting ? 'Traitement en cours...' : (editingId ? 'Confirmer les Modifications' : 'Enregistrer le Partenaire')}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
