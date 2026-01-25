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
    FileText,
    Search,
    CreditCard,
    Eye,
    XCircle,
    Plus,
    ArrowLeft
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { invoiceService, paymentService } from '@/services/finance.service';
import { patientService } from '@/services/patient.service';
import { authService } from '@/services/auth.service';
import type { InvoiceListItem, Invoice, CreatePaymentDto, PaymentMethod, CreateInvoiceDto } from '@/types/finance.types';
import type { Patient, User } from '@/types';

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

// Status badge variants
const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    paid: 'default',
    pending: 'secondary',
    partial: 'secondary',
    cancelled: 'destructive',
};

// Payment method options
const paymentMethods: { key: PaymentMethod; label: string }[] = [
    { key: 'cash', label: 'Espèces' },
    { key: 'card', label: 'Carte bancaire' },
    { key: 'transfer', label: 'Virement' },
    { key: 'check', label: 'Chèque' },
];

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    // Payment modal
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
    const [paymentReference, setPaymentReference] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [paymentError, setPaymentError] = useState<string | null>(null);

    // Create Invoice modal
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [patients, setPatients] = useState<Patient[]>([]);
    const [doctors, setDoctors] = useState<User[]>([]);
    const [createFormData, setCreateFormData] = useState<CreateInvoiceDto>({
        patient: 0,
        doctor: 0,
        amount: '', // Initialize as string for input
        description: '',
        due_date: new Date().toISOString().split('T')[0],
    });
    const [createError, setCreateError] = useState<string | null>(null);

    useEffect(() => {
        fetchInvoices();
    }, [statusFilter]);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const filters = statusFilter && statusFilter !== 'all'
                ? { status: statusFilter as 'pending' | 'paid' | 'partial' | 'cancelled' }
                : undefined;
            const data = await invoiceService.getAll(filters);
            setInvoices(data.results);
        } catch (err) {
            console.error('Failed to load invoices:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenPayment = async (invoiceId: number) => {
        try {
            const invoice = await invoiceService.getById(invoiceId);
            setSelectedInvoice(invoice);
            setPaymentAmount(String(invoice.remaining_amount));
            setPaymentMethod('cash');
            setPaymentReference('');
            setPaymentError(null);
            setIsPaymentOpen(true);
        } catch (err) {
            console.error('Failed to load invoice:', err);
        }
    };

    const handleSubmitPayment = async () => {
        if (!selectedInvoice) return;

        try {
            setSubmitting(true);
            setPaymentError(null);

            const paymentData: CreatePaymentDto = {
                invoice: selectedInvoice.id,
                amount: paymentAmount,
                payment_method: paymentMethod,
                reference: paymentReference,
            };

            await paymentService.create(paymentData);
            setIsPaymentOpen(false);
            fetchInvoices();
        } catch (err) {
            setPaymentError(err instanceof Error ? err.message : 'Erreur lors de l\'enregistrement');
        } finally {
            setSubmitting(false);
        }
    };

    const handleOpenCreate = async () => {
        setCreateError(null);
        setCreateFormData({
            patient: 0,
            doctor: 0,
            amount: '',
            description: '',
            due_date: new Date().toISOString().split('T')[0],
        });
        setIsCreateOpen(true);

        // Fetch data if not already loaded
        if (patients.length === 0 || doctors.length === 0) {
            try {
                const [patientsData, doctorsData] = await Promise.all([
                    patientService.getPatients(),
                    authService.getUsers('doctor')
                ]);
                setPatients(patientsData);
                setDoctors(doctorsData);
            } catch (err) {
                console.error('Failed to load form data:', err);
                setCreateError('Impossible de charger la liste des patients ou médecins');
            }
        }
    };

    const handleSubmitCreate = async () => {
        try {
            setSubmitting(true);
            setCreateError(null);

            if (!createFormData.patient || !createFormData.doctor || !createFormData.amount) {
                setCreateError('Veuillez remplir tous les champs obligatoires');
                setSubmitting(false);
                return;
            }

            await invoiceService.create(createFormData);
            setIsCreateOpen(false);
            fetchInvoices();
        } catch (err) {
            setCreateError(err instanceof Error ? err.message : 'Erreur lors de la création');
        } finally {
            setSubmitting(false);
        }
    };

    // Filter invoices by search query
    const filteredInvoices = invoices.filter((invoice) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            invoice.invoice_number.toLowerCase().includes(query) ||
            invoice.patient_name.toLowerCase().includes(query) ||
            invoice.doctor_name.toLowerCase().includes(query)
        );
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
                            Gestion des <span className="text-primary">Factures</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-1">Audit financier et suivi des encaissements patients.</p>
                    </div>
                </div>
                <Button
                    onClick={handleOpenCreate}
                    className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest"
                >
                    <Plus className="h-5 w-5" />
                    Nouvelle Facture
                </Button>
            </div>

            {/* Filters */}
            <Card className="glass border-none shadow-2xl rounded-3xl animate-in delay-200">
                <CardContent className="p-8">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60" />
                            <Input
                                className="pl-12 h-14 rounded-2xl bg-white/50 border-border/50 shadow-inner font-medium text-lg focus:bg-white transition-all"
                                placeholder="Rechercher une facture (Réf, Patient, Docteur)..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-64 h-14 rounded-2xl bg-white/50 border-border/50 font-black uppercase tracking-widest text-[10px]">
                                <SelectValue placeholder="Tous les statuts" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-none shadow-2xl">
                                <SelectItem value="all" className="rounded-lg">Tous les statuts</SelectItem>
                                <SelectItem value="pending" className="rounded-lg">Non payé</SelectItem>
                                <SelectItem value="partial" className="rounded-lg">Partiellement payé</SelectItem>
                                <SelectItem value="paid" className="rounded-lg">Payé</SelectItem>
                                <SelectItem value="cancelled" className="rounded-lg">Annulé</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Invoices Table */}
            <Card className="glass border-none shadow-2xl animate-in delay-300 overflow-hidden rounded-[2.5rem]">
                <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-10">
                    <CardTitle className="flex items-center gap-4 text-2xl font-black text-foreground">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                            <FileText className="h-6 w-6" />
                        </div>
                        Journal de Facturation
                        <Badge className="bg-primary/10 text-primary border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
                            {filteredInvoices.length} Documents
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-muted/50">
                                <TableRow className="hover:bg-transparent border-border/50">
                                    <TableHead className="pl-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Référence</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Patient & Médecin</TableHead>
                                    <TableHead className="text-right text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Total Facturé</TableHead>
                                    <TableHead className="text-right text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Déjà Réglé</TableHead>
                                    <TableHead className="text-right text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Solde Restant</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Statut</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Date</TableHead>
                                    <TableHead className="text-right pr-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredInvoices.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-32 text-muted-foreground italic font-medium border-2 border-dashed border-border/20 rounded-b-[2.5rem]">
                                            <FileText className="h-12 w-12 mx-auto mb-4 opacity-5" />
                                            Aucun flux financier détecté pour ces critères.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredInvoices.map((invoice) => (
                                        <TableRow key={invoice.id} className="group border-border/40 hover:bg-primary/5 transition-all">
                                            <TableCell className="pl-10 py-6">
                                                <span className="font-black text-sm text-foreground tabular-nums tracking-wider">{invoice.invoice_number}</span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-black text-foreground text-sm group-hover:text-primary transition-colors">{invoice.patient_name}</span>
                                                    <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest italic">Dr. {invoice.doctor_name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span className="font-black text-sm tabular-nums">{formatCurrency(invoice.amount)}</span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span className="font-bold text-sm text-emerald-600 tabular-nums">{formatCurrency(invoice.amount_paid)}</span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span className={cn(
                                                    "font-black text-sm tabular-nums",
                                                    Number(invoice.remaining_amount) > 0 ? "text-rose-500" : "text-emerald-600"
                                                )}>
                                                    {formatCurrency(invoice.remaining_amount)}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={cn(
                                                    "px-2.5 h-6 text-[9px] uppercase font-black tracking-widest rounded-xl border-none shadow-sm",
                                                    invoice.status === 'paid' ? "bg-emerald-100 text-emerald-700" :
                                                        invoice.status === 'pending' ? "bg-amber-100 text-amber-700" :
                                                            invoice.status === 'partial' ? "bg-blue-100 text-blue-700" :
                                                                invoice.status === 'cancelled' ? "bg-rose-100 text-rose-700" : "bg-muted text-muted-foreground"
                                                )}>
                                                    {invoice.status_display}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{formatDate(invoice.created_at)}</span>
                                            </TableCell>
                                            <TableCell className="text-right pr-10">
                                                <div className="flex gap-2 justify-end">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-10 w-10 rounded-xl hover:bg-primary hover:text-white transition-all active:scale-90"
                                                        onClick={() => window.location.href = `/dashboard/finances/invoices/${invoice.id}`}
                                                    >
                                                        <Eye className="h-5 w-5" />
                                                    </Button>
                                                    {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="h-10 w-10 rounded-xl bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all active:scale-90"
                                                            onClick={() => handleOpenPayment(invoice.id)}
                                                        >
                                                            <CreditCard className="h-5 w-5" />
                                                        </Button>
                                                    )}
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

            {/* Payment Modal */}
            <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            Enregistrer un Paiement
                        </DialogTitle>
                        <DialogDescription>
                            Enregistrez le paiement pour cette facture
                        </DialogDescription>
                    </DialogHeader>
                    {selectedInvoice && (
                        <div className="space-y-4">
                            {/* Invoice Info */}
                            <div className="p-4 bg-muted rounded-lg space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Facture:</span>
                                    <span className="font-medium">{selectedInvoice.invoice_number}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Patient:</span>
                                    <span>{selectedInvoice.patient_name}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Montant total:</span>
                                    <span>{formatCurrency(selectedInvoice.amount)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Déjà payé:</span>
                                    <span>{formatCurrency(selectedInvoice.amount_paid)}</span>
                                </div>
                                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                                    <span>Reste à payer:</span>
                                    <span className="text-primary">
                                        {formatCurrency(selectedInvoice.remaining_amount)}
                                    </span>
                                </div>
                            </div>

                            {/* Payment Form */}
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Montant du paiement</Label>
                                    <div className="relative">
                                        <Input
                                            id="amount"
                                            type="number"
                                            placeholder="0.00"
                                            value={paymentAmount}
                                            onChange={(e) => setPaymentAmount(e.target.value)}
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">DT</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="method">Mode de paiement</Label>
                                    <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {paymentMethods.map((method) => (
                                                <SelectItem key={method.key} value={method.key}>
                                                    {method.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="reference">Référence (optionnel)</Label>
                                    <Input
                                        id="reference"
                                        placeholder="Numéro de transaction, chèque..."
                                        value={paymentReference}
                                        onChange={(e) => setPaymentReference(e.target.value)}
                                    />
                                </div>

                                {paymentError && (
                                    <div className="p-3 bg-destructive/10 text-destructive rounded-lg flex items-center gap-2">
                                        <XCircle className="h-4 w-4" />
                                        {paymentError}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsPaymentOpen(false)}>
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSubmitPayment}
                            disabled={!paymentAmount || parseFloat(paymentAmount) <= 0 || submitting}
                        >
                            {submitting ? 'Enregistrement...' : 'Enregistrer le paiement'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {/* Create Invoice Modal */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5" />
                            Nouvelle Facture
                        </DialogTitle>
                        <DialogDescription>
                            Créer une nouvelle facture manuellement
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Patient *</Label>
                                <Select
                                    value={String(createFormData.patient || '')}
                                    onValueChange={(v) => setCreateFormData({ ...createFormData, patient: Number(v) })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner un patient" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {patients.map((patient) => (
                                            <SelectItem key={patient.id} value={String(patient.id)}>
                                                {patient.first_name} {patient.last_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Médecin *</Label>
                                <Select
                                    value={String(createFormData.doctor || '')}
                                    onValueChange={(v) => setCreateFormData({ ...createFormData, doctor: Number(v) })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner un médecin" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {doctors.map((doctor) => (
                                            <SelectItem key={doctor.id} value={String(doctor.id)}>
                                                {doctor.first_name} {doctor.last_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Montant (DT) *</Label>
                                <Input
                                    type="number"
                                    placeholder="0.00"
                                    value={createFormData.amount}
                                    onChange={(e) => setCreateFormData({ ...createFormData, amount: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Date d'échéance</Label>
                                <Input
                                    type="date"
                                    value={createFormData.due_date}
                                    onChange={(e) => setCreateFormData({ ...createFormData, due_date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                                placeholder="Description de la facture..."
                                value={createFormData.description}
                                onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                                rows={3}
                            />
                        </div>

                        {createError && (
                            <div className="p-3 bg-destructive/10 text-destructive rounded-lg flex items-center gap-2 text-sm">
                                <XCircle className="h-4 w-4" />
                                {createError}
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                            Annuler
                        </Button>
                        <Button onClick={handleSubmitCreate} disabled={submitting}>
                            {submitting ? 'Création...' : 'Créer la facture'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
