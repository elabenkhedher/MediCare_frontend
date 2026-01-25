'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    ArrowLeft,
    FileText,
    CreditCard,
    User,
    Calendar,
    DollarSign,
    CheckCircle,
    XCircle,
    Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { invoiceService, paymentService } from '@/services/finance.service';
import type { Invoice, PaymentListItem } from '@/types/finance.types';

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
        hour: '2-digit',
        minute: '2-digit',
    });
};

// Status badge variants
const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    paid: 'default',
    pending: 'secondary',
    partial: 'secondary',
    cancelled: 'destructive',
};

// Payment method display
const paymentMethodLabels: Record<string, string> = {
    cash: 'Espèces',
    card: 'Carte bancaire',
    transfer: 'Virement',
    check: 'Chèque',
};

export default function InvoiceDetailPage() {
    const params = useParams();
    const invoiceId = params.id as string;

    const [invoice, setInvoice] = useState<Invoice | null>(null);
    const [payments, setPayments] = useState<PaymentListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (invoiceId) {
            fetchInvoiceData();
        }
    }, [invoiceId]);

    const fetchInvoiceData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [invoiceData, paymentsData] = await Promise.all([
                invoiceService.getById(Number(invoiceId)),
                paymentService.getAll(Number(invoiceId))
            ]);

            setInvoice(invoiceData);
            setPayments(paymentsData.results);
        } catch (err) {
            console.error('Failed to load invoice:', err);
            setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    if (error || !invoice) {
        return (
            <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                    <Button
                        variant="ghost"
                        onClick={() => window.history.back()}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour
                    </Button>
                </div>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center py-8">
                            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                            <h3 className="text-lg font-semibold mb-2">Erreur de chargement</h3>
                            <p className="text-muted-foreground">{error || 'Facture introuvable'}</p>
                        </div>
                    </CardContent>
                </Card>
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
                            Facture <span className="text-primary">{invoice.invoice_number}</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-1">Consultation détaillée du flux financier.</p>
                    </div>
                </div>
                <Badge className={cn(
                    "px-6 h-12 text-sm uppercase font-black tracking-[0.2em] rounded-2xl border-none shadow-xl",
                    invoice.status === 'paid' ? "bg-emerald-100 text-emerald-700" :
                        invoice.status === 'pending' ? "bg-amber-100 text-amber-700" :
                            invoice.status === 'partial' ? "bg-blue-100 text-blue-700" :
                                invoice.status === 'cancelled' ? "bg-rose-100 text-rose-700" : "bg-muted text-muted-foreground"
                )}>
                    {invoice.status_display}
                </Badge>
            </div>

            {/* Invoice Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in delay-200">
                <Card className="lg:col-span-2 glass border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-10">
                        <CardTitle className="text-2xl font-black flex items-center gap-3">
                            <FileText className="h-6 w-6 text-primary" />
                            Résumé de la Transaction
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-10 space-y-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-6">
                                <div className="flex items-center gap-4 group">
                                    <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                        <User className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">Patient bénéficiaire</p>
                                        <p className="font-black text-lg">{invoice.patient_name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 group">
                                    <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                        <User className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">Médecin traitant</p>
                                        <p className="font-black text-lg">Dr. {invoice.doctor_name}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="flex items-center gap-4 group">
                                    <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                        <Calendar className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">Date d'échéance</p>
                                        <p className="font-black text-lg">
                                            {invoice.due_date ? formatDate(invoice.due_date).split(' ')[0] : 'Non définie'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 group">
                                    <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                        <FileText className="h-7 w-7" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">Date d'émission</p>
                                        <p className="font-black text-lg">{formatDate(invoice.created_at).split(' ')[0]}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {invoice.description && (
                            <div className="p-8 bg-muted/30 rounded-3xl border border-border/10 italic text-muted-foreground font-medium">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mb-3 not-italic">Observations</p>
                                "{invoice.description}"
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="space-y-8">
                    <Card className="glass border-none shadow-2xl rounded-[2.5rem] bg-gradient-to-br from-primary to-primary-dark text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <DollarSign className="h-24 w-24" />
                        </div>
                        <CardContent className="p-10 flex flex-col justify-center gap-2">
                            <p className="text-[11px] font-black uppercase tracking-[0.2em] opacity-80">Total Facturé</p>
                            <p className="text-5xl font-black tabular-nums tracking-tighter">{formatCurrency(invoice.amount)}</p>
                        </CardContent>
                    </Card>

                    <Card className="glass border-none shadow-2xl rounded-[2.5rem] p-10 space-y-8">
                        <div>
                            <div className="flex justify-between items-end mb-2">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Réglé</p>
                                <p className="font-black text-emerald-600 text-lg">{formatCurrency(invoice.amount_paid)}</p>
                            </div>
                            <div className="h-4 w-full bg-muted/30 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/20 transition-all duration-1000"
                                    style={{ width: `${Math.min((Number(invoice.amount_paid) / Number(invoice.amount)) * 100, 100)}%` }}
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-border/10">
                            <div className="flex justify-between items-center">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic">Reste à payer</p>
                                <p className={cn(
                                    "text-3xl font-black tabular-nums tracking-tighter",
                                    Number(invoice.remaining_amount) > 0 ? "text-rose-500" : "text-emerald-600"
                                )}>
                                    {formatCurrency(invoice.remaining_amount)}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Payments History */}
            <Card className="glass border-none shadow-2xl animate-in delay-300 overflow-hidden rounded-[2.5rem]">
                <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-muted/50 to-transparent p-10">
                    <CardTitle className="text-2xl font-black flex items-center gap-3">
                        <CreditCard className="h-6 w-6 text-primary" />
                        Historique des encaissements
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                    {payments.length === 0 ? (
                        <div className="py-24 text-center text-muted-foreground italic font-medium">
                            <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-5" />
                            Aucun versement enregistré pour cette facture.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-muted/30">
                                    <TableRow className="hover:bg-transparent border-border/50">
                                        <TableHead className="pl-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Horodatage</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Méthode</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Référence</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Agent de caisse</TableHead>
                                        <TableHead className="text-right text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Montant Versé</TableHead>
                                        <TableHead className="text-right pr-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Validation</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.map((payment) => (
                                        <TableRow key={payment.id} className="border-border/40 hover:bg-primary/5 transition-all">
                                            <TableCell className="pl-10 py-6">
                                                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{formatDate(payment.created_at)}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className="bg-white/50 border-primary/10 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg italic">
                                                    {paymentMethodLabels[payment.payment_method] || payment.payment_method}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <span className="font-bold text-sm text-foreground/70 tabular-nums lowercase italic">
                                                    {payment.reference || '—'}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest tracking-tighter">
                                                    {payment.processed_by_name}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <span className="font-black text-sm text-emerald-600 tabular-nums">{formatCurrency(payment.amount)}</span>
                                            </TableCell>
                                            <TableCell className="text-right pr-10">
                                                <Badge className={cn(
                                                    "px-2.5 h-6 text-[9px] uppercase font-black tracking-widest rounded-xl border-none shadow-sm",
                                                    payment.is_cancelled ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                                                )}>
                                                    {payment.is_cancelled ? 'Annulé' : 'Confirmé'}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
