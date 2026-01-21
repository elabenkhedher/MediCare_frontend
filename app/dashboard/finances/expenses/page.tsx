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
} from '@/components/ui/dialog';
import {
    TrendingDown,
    Plus,
    Search,
    Trash2,
    Calendar
} from 'lucide-react';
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
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <TrendingDown className="h-7 w-7 text-destructive" />
                    Gestion des Dépenses
                </h1>
                <Button onClick={handleOpenAdd}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle Dépense
                </Button>
            </div>

            {/* Filters & Total */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="md:col-span-3">
                    <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    className="pl-10"
                                    placeholder="Rechercher..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Catégorie" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Toutes</SelectItem>
                                    {expenseCategories.map((cat) => (
                                        <SelectItem key={cat.key} value={cat.key}>{cat.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-0">
                    <CardContent className="p-4">
                        <p className="text-sm opacity-80">Total</p>
                        <p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p>
                    </CardContent>
                </Card>
            </div>

            {/* Expenses Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>DATE</TableHead>
                                <TableHead>CATÉGORIE</TableHead>
                                <TableHead>DESCRIPTION</TableHead>
                                <TableHead>FOURNISSEUR</TableHead>
                                <TableHead className="text-right">MONTANT</TableHead>
                                <TableHead>ENREGISTRÉ PAR</TableHead>
                                <TableHead className="text-right">ACTIONS</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredExpenses.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        Aucune dépense trouvée
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredExpenses.map((expense) => (
                                    <TableRow key={expense.id}>
                                        <TableCell>{formatDate(expense.expense_date)}</TableCell>
                                        <TableCell>
                                            <Badge variant={categoryVariants[expense.category] || 'default'}>
                                                {expense.category_display}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="max-w-xs truncate">{expense.description}</TableCell>
                                        <TableCell>{expense.supplier_name || '—'}</TableCell>
                                        <TableCell className="text-right font-semibold text-red-600">
                                            {formatCurrency(expense.amount)}
                                        </TableCell>
                                        <TableCell>{expense.recorded_by_name}</TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleDelete(expense.id)}
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Add Expense Modal */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <TrendingDown className="h-5 w-5" />
                            Nouvelle Dépense
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Catégorie</Label>
                                <Select value={expenseData.category} onValueChange={(v) => setExpenseData({ ...expenseData, category: v as ExpenseCategory })}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {expenseCategories.map((cat) => (
                                            <SelectItem key={cat.key} value={cat.key}>{cat.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Montant</Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        placeholder="0.00"
                                        value={String(expenseData.amount)}
                                        onChange={(e) => setExpenseData({ ...expenseData, amount: e.target.value })}
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">DT</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Date</Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="date"
                                    className="pl-10"
                                    value={expenseData.expense_date}
                                    onChange={(e) => setExpenseData({ ...expenseData, expense_date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Fournisseur (optionnel)</Label>
                            <Select value={expenseData.supplier ? String(expenseData.supplier) : 'none'} onValueChange={(v) => setExpenseData({ ...expenseData, supplier: v !== 'none' ? Number(v) : undefined })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Aucun" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Aucun</SelectItem>
                                    {suppliers.map((sup) => (
                                        <SelectItem key={sup.id} value={String(sup.id)}>{sup.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                                placeholder="Détails de la dépense..."
                                value={expenseData.description}
                                onChange={(e) => setExpenseData({ ...expenseData, description: e.target.value })}
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsOpen(false)}>
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={!expenseData.amount || !expenseData.description || submitting}
                        >
                            {submitting ? 'Enregistrement...' : 'Enregistrer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
