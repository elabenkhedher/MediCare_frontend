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
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    onClick={() => window.history.back()}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour aux factures
                </Button>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <FileText className="h-7 w-7" />
                    Facture {invoice.invoice_number}
                </h1>
            </div>

            {/* Invoice Summary */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Détails de la facture</span>
                        <Badge variant={statusVariants[invoice.status] || 'default'}>
                            {invoice.status_display}
                        </Badge>
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                            <User className="h-8 w-8 text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Patient</p>
                                <p className="font-semibold">{invoice.patient_name}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                            <User className="h-8 w-8 text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Médecin</p>
                                <p className="font-semibold">{invoice.doctor_name}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                            <DollarSign className="h-8 w-8 text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Montant total</p>
                                <p className="font-semibold text-lg">{formatCurrency(invoice.amount)}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                            <Calendar className="h-8 w-8 text-muted-foreground" />
                            <div>
                                <p className="text-sm text-muted-foreground">Date d'échéance</p>
                                <p className="font-semibold">
                                    {invoice.due_date ? formatDate(invoice.due_date) : 'Non définie'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Montant payé</p>
                            <p className="text-2xl font-bold text-green-600">
                                {formatCurrency(invoice.amount_paid)}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Reste à payer</p>
                            <p className="text-2xl font-bold text-amber-600">
                                {formatCurrency(invoice.remaining_amount)}
                            </p>
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">Statut</p>
                            <div className="flex items-center justify-center gap-2 mt-1">
                                {invoice.status === 'paid' && <CheckCircle className="h-5 w-5 text-green-600" />}
                                {invoice.status === 'pending' && <Clock className="h-5 w-5 text-amber-600" />}
                                {invoice.status === 'cancelled' && <XCircle className="h-5 w-5 text-red-600" />}
                                <Badge variant={statusVariants[invoice.status] || 'default'}>
                                    {invoice.status_display}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {invoice.description && (
                        <div className="pt-4 border-t">
                            <h4 className="font-semibold mb-2">Description</h4>
                            <p className="text-muted-foreground">{invoice.description}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Payments History */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Historique des paiements
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {payments.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            Aucun paiement enregistré
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Montant</TableHead>
                                    <TableHead>Méthode</TableHead>
                                    <TableHead>Référence</TableHead>
                                    <TableHead>Enregistré par</TableHead>
                                    <TableHead>Statut</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {payments.map((payment) => (
                                    <TableRow key={payment.id}>
                                        <TableCell>{formatDate(payment.created_at)}</TableCell>
                                        <TableCell className="font-semibold">
                                            {formatCurrency(payment.amount)}
                                        </TableCell>
                                        <TableCell>
                                            {paymentMethodLabels[payment.payment_method] || payment.payment_method}
                                        </TableCell>
                                        <TableCell>
                                            {payment.reference || '-'}
                                        </TableCell>
                                        <TableCell>{payment.processed_by_name}</TableCell>
                                        <TableCell>
                                            <Badge variant={payment.is_cancelled ? 'destructive' : 'default'}>
                                                {payment.is_cancelled ? 'Annulé' : 'Validé'}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}