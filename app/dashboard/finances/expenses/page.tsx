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
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    TrendingDown,
    Plus,
    Search,
    Trash2,
    Calendar,
    ArrowLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { expenseService, supplierService } from '@/services/finance.service';
import type { Expense, CreateExpenseDto, ExpenseCategory, SupplierListItem } from '@/types/finance.types';

// Format currency
const formatCurrency = (value: number | string) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return num.toFixed(2) + ' DT';
};

// Format date
const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

// Category colors
const categoryVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    supplies: 'default',
    salary: 'secondary',
    rent: 'outline',
    utilities: 'secondary',
    equipment: 'destructive',
    maintenance: 'outline',
    other: 'outline',
};

// Category options
const expenseCategories: { key: ExpenseCategory; label: string }[] = [
    { key: 'supplies', label: 'Fournitures' },
    { key: 'salary', label: 'Salaires' },
    { key: 'rent', label: 'Loyer' },
    { key: 'utilities', label: 'Charges' },
    { key: 'equipment', label: 'Équipement' },
    { key: 'maintenance', label: 'Maintenance' },
    { key: 'other', label: 'Autre' },
];

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<string>('all');

    // Add expense modal
    const [isOpen, setIsOpen] = useState(false);
    const [expenseData, setExpenseData] = useState<CreateExpenseDto>({
        category: 'supplies',
        amount: '',
        description: '',
        expense_date: new Date().toISOString().split('T')[0],
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, [categoryFilter]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [expensesData, suppliersData] = await Promise.all([
                expenseService.getAll(categoryFilter && categoryFilter !== 'all' ? { category: categoryFilter as ExpenseCategory } : undefined),
                supplierService.getAll(),
            ]);
            setExpenses(expensesData.results);
            setSuppliers(suppliersData.results);
        } catch (err) {
            console.error('Failed to load data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenAdd = () => {
        setExpenseData({
            category: 'supplies',
            amount: '',
            description: '',
            expense_date: new Date().toISOString().split('T')[0],
        });
        setIsOpen(true);
    };

    const handleSubmit = async () => {
        try {
            setSubmitting(true);
            await expenseService.create(expenseData);
            setIsOpen(false);
            fetchData();
        } catch (err) {
            console.error('Failed to create expense:', err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette dépense ?')) return;
        try {
            await expenseService.delete(id);
            fetchData();
        } catch (err) {
            console.error('Failed to delete expense:', err);
        }
    };

    // Filter expenses by search
    const filteredExpenses = expenses.filter((expense) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            expense.description.toLowerCase().includes(query) ||
            expense.category_display.toLowerCase().includes(query) ||
            (expense.supplier_name?.toLowerCase().includes(query) ?? false)
        );
    });

    // Calculate total
    const totalExpenses = filteredExpenses.reduce((sum, exp) => {
        return sum + (typeof exp.amount === 'string' ? parseFloat(exp.amount) : exp.amount);
    }, 0);

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-64" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Skeleton className="h-16 md:col-span-3" />
                    <Skeleton className="h-16" />
                </div>
                <Skeleton className="h-96" />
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
                            Gestion des <span className="text-rose-500">Dépenses</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-1">Contrôle des flux sortants, charges et frais fixes du cabinet.</p>
                    </div>
                </div>
                <Button
                    onClick={handleOpenAdd}
                    className="h-14 px-8 rounded-2xl bg-rose-500 hover:bg-rose-600 shadow-xl shadow-rose-500/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest text-white border-none"
                >
                    <Plus className="h-5 w-5" />
                    Nouvelle Dépense
                </Button>
            </div>

            {/* Filters & Total */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <Card className="md:col-span-3 glass border-none shadow-2xl rounded-3xl animate-in delay-200">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60" />
                                <Input
                                    className="pl-12 h-14 rounded-2xl bg-white/50 border-border/50 shadow-inner font-medium text-lg focus:bg-white transition-all"
                                    placeholder="Chercher une dépense ou un fournisseur..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                <SelectTrigger className="w-full md:w-64 h-14 rounded-2xl bg-white/50 border-border/50 font-black uppercase tracking-widest text-[10px]">
                                    <SelectValue placeholder="Catégorie" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-none shadow-2xl">
                                    <SelectItem value="all" className="rounded-lg">Toutes les catégories</SelectItem>
                                    {expenseCategories.map((cat) => (
                                        <SelectItem key={cat.key} value={cat.key} className="rounded-lg">{cat.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
                <Card className="relative overflow-hidden border-none shadow-2xl rounded-3xl bg-gradient-to-br from-rose-500 to-rose-700 text-white animate-in delay-300">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <TrendingDown className="h-20 w-20 rotate-12" />
                    </div>
                    <CardContent className="p-8 flex flex-col justify-center h-full gap-2">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Total des Charges</p>
                        <p className="text-4xl font-black tabular-nums tracking-tighter">{formatCurrency(totalExpenses)}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Expenses Table */}
            <Card className="glass border-none shadow-2xl animate-in delay-300 overflow-hidden rounded-[2.5rem]">
                <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-rose-50 to-transparent dark:from-rose-950/10 p-10">
                    <CardTitle className="flex items-center gap-4 text-2xl font-black text-foreground">
                        <div className="h-12 w-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                            <TrendingDown className="h-6 w-6" />
                        </div>
                        Livre des Dépenses
                        <Badge className="bg-rose-100 text-rose-700 border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
                            {filteredExpenses.length} Opérations
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow className="hover:bg-transparent border-border/50">
                                    <TableHead className="pl-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Date d'Operation</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Catégorie</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Détails & Justification</TableHead>
                                    <TableHead className="text-right text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Montant Débité</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Responsable</TableHead>
                                    <TableHead className="text-right pr-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredExpenses.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-32 text-muted-foreground italic font-medium border-2 border-dashed border-border/20 rounded-b-[2.5rem]">
                                            <TrendingDown className="h-12 w-12 mx-auto mb-4 opacity-5" />
                                            Aucun flux sortant enregistré pour cette période.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredExpenses.map((expense) => (
                                        <TableRow key={expense.id} className="group border-border/40 hover:bg-rose-50 transition-all">
                                            <TableCell className="pl-10 py-6">
                                                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{formatDate(expense.expense_date)}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={cn(
                                                    "px-2.5 h-6 text-[9px] uppercase font-black tracking-widest rounded-xl border-none shadow-sm",
                                                    expense.category === 'equipment' ? "bg-rose-100 text-rose-700" :
                                                        expense.category === 'salary' ? "bg-blue-100 text-blue-700" :
                                                            expense.category === 'rent' ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"
                                                )}>
                                                    {expense.category_display}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="max-w-xs">
                                                <div className="flex flex-col gap-0.5">
                                                    <p className="font-bold text-sm text-foreground leading-tight truncate">{expense.description}</p>
                                                    <span className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest italic">{expense.supplier_name || '—'}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span className="font-black text-sm text-rose-600 tabular-nums">-{formatCurrency(expense.amount)}</span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{expense.recorded_by_name}</span>
                                            </TableCell>
                                            <TableCell className="text-right pr-10">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-10 w-10 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all active:scale-90"
                                                    onClick={() => handleDelete(expense.id)}
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Add Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-2xl glass border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-gradient-to-br from-rose-500/10 via-transparent to-transparent p-10 pb-6 border-b border-border/10">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-4 text-3xl font-black text-foreground tracking-tighter">
                                <div className="h-14 w-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-inner">
                                    <TrendingDown className="h-7 w-7" />
                                </div>
                                Débit de Trésorerie
                            </DialogTitle>
                            <DialogDescription className="text-muted-foreground font-medium italic text-base mt-2">
                                Enregistrement d'une nouvelle charge, dépense ou frais de fonctionnement.
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Type de Charge *</Label>
                                <Select
                                    value={expenseData.category}
                                    onValueChange={(v) => setExpenseData({ ...expenseData, category: v as ExpenseCategory })}
                                >
                                    <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-border/50 font-black uppercase tracking-widest text-[10px] px-6">
                                        <SelectValue placeholder="Choisir" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                                        {expenseCategories.map((cat) => (
                                            <SelectItem key={cat.key} value={cat.key} className="rounded-xl font-bold">
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Montant à Débiter *</Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-black text-lg px-6 pr-12 text-rose-600"
                                        placeholder="0.00"
                                        value={expenseData.amount}
                                        onChange={(e) => setExpenseData({ ...expenseData, amount: e.target.value })}
                                    />
                                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-muted-foreground/40 text-xs">DT</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Bénéficiaire / Fournisseur</Label>
                            <Select
                                value={expenseData.supplier ? String(expenseData.supplier) : 'none'}
                                onValueChange={(v) => setExpenseData({ ...expenseData, supplier: v !== 'none' ? parseInt(v) : undefined })}
                            >
                                <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-border/50 font-black uppercase tracking-widest text-[10px] px-6">
                                    <SelectValue placeholder="Sélectionner l'entité" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-none shadow-2xl">
                                    <SelectItem value="none" className="rounded-xl font-bold">Autre / Non spécifié</SelectItem>
                                    {suppliers.map((sup) => (
                                        <SelectItem key={sup.id} value={String(sup.id)} className="rounded-xl font-bold">
                                            {sup.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Justification & Détails *</Label>
                            <Textarea
                                className="min-h-[100px] rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-medium text-sm px-6 py-4 resize-none"
                                placeholder="Nature précise de la dépense..."
                                value={expenseData.description}
                                onChange={(e) => setExpenseData({ ...expenseData, description: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Date d'Opération</Label>
                                <Input
                                    type="date"
                                    className="h-14 rounded-2xl bg-muted/30 border-border/50 focus:bg-white transition-all font-bold px-6"
                                    value={expenseData.expense_date}
                                    onChange={(e) => setExpenseData({ ...expenseData, expense_date: e.target.value })}
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground/70 ml-1">Justificatif (Scan/Photo)</Label>
                                <div className="h-14 flex items-center px-6 rounded-2xl bg-muted/20 border border-dashed border-border/50 group/file">
                                    <Input
                                        type="file"
                                        className="hidden"
                                        id="expense-receipt"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) setExpenseData({ ...expenseData, receipt: file });
                                        }}
                                    />
                                    <Label htmlFor="expense-receipt" className="flex items-center gap-2 cursor-pointer w-full text-muted-foreground font-bold text-xs uppercase tracking-widest">
                                        <Calendar className="h-4 w-4" />
                                        {expenseData.receipt ? (expenseData.receipt as File).name : "Choisir un fichier"}
                                    </Label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-10 bg-muted/20 border-t border-border/10 flex gap-4">
                        <Button
                            variant="ghost"
                            onClick={() => setIsOpen(false)}
                            className="h-14 flex-1 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white transition-all"
                        >
                            Fermer
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={!expenseData.category || !expenseData.amount || !expenseData.description || submitting}
                            className="h-14 flex-[2] rounded-2xl bg-rose-600 hover:bg-rose-700 shadow-xl shadow-rose-600/20 transition-all hover:scale-105 active:scale-95 font-black uppercase tracking-widest text-xs text-white border-none"
                        >
                            {submitting ? 'Validation...' : 'Confirmer le Débit'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
