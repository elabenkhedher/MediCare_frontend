'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    DollarSign,
    TrendingUp,
    TrendingDown,
    FileText,
    CreditCard,
    AlertTriangle,
    Package,
    Users
} from 'lucide-react';
import { financeReportService, invoiceService, stockService } from '@/services/finance.service';
import type { FinanceStats, InvoiceListItem, Stock } from '@/types/finance.types';

// Format currency
const formatCurrency = (value: number | string) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return num.toFixed(2) + ' DT';
};

// Status badge variants
const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    paid: 'default',
    pending: 'secondary',
    partial: 'secondary',
    cancelled: 'destructive',
};

export default function FinancesDashboardPage() {
    const [stats, setStats] = useState<FinanceStats | null>(null);
    const [recentInvoices, setRecentInvoices] = useState<InvoiceListItem[]>([]);
    const [lowStockItems, setLowStockItems] = useState<Stock[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch each data source independently to be resilient to failures
            const [statsResult, invoicesResult, stockResult] = await Promise.allSettled([
                financeReportService.getStats(),
                invoiceService.getAll(),
                stockService.getAlerts(),
            ]);

            // Handle stats - may fail if user doesn't have permission
            if (statsResult.status === 'fulfilled') {
                setStats(statsResult.value);
            } else {
                console.warn('Could not load stats:', statsResult.reason);
                // Set default stats
                setStats({
                    today_revenue: 0,
                    today_payment_count: 0,
                    month_revenue: 0,
                    month_payment_count: 0,
                    pending_amount: 0,
                    pending_invoice_count: 0,
                    treasury_balance: 0,
                });
            }

            // Handle invoices
            if (invoicesResult.status === 'fulfilled') {
                setRecentInvoices(invoicesResult.value.results?.slice(0, 5) || []);
            } else {
                console.warn('Could not load invoices:', invoicesResult.reason);
                setRecentInvoices([]);
            }

            // Handle stock alerts
            if (stockResult.status === 'fulfilled') {
                setLowStockItems(stockResult.value || []);
            } else {
                console.warn('Could not load stock alerts:', stockResult.reason);
                setLowStockItems([]);
            }
        } catch (err) {
            console.error('Failed to load dashboard data:', err);
            setError('Erreur lors du chargement des données financières');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-8 w-64" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-32" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
                <p className="text-destructive">{error}</p>
                <Button onClick={fetchDashboardData}>
                    Réessayer
                </Button>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Tableau de Bord Financier</h1>
                <Button onClick={() => window.location.href = '/dashboard/finances/invoices'}>
                    <FileText className="mr-2 h-4 w-4" />
                    Voir toutes les factures
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Today's Revenue */}
                <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm opacity-80">Recettes du jour</p>
                                <p className="text-2xl font-bold mt-1">
                                    {stats ? formatCurrency(stats.today_revenue) : '—'}
                                </p>
                                <p className="text-sm opacity-80 mt-1">
                                    {stats?.today_payment_count || 0} paiement(s)
                                </p>
                            </div>
                            <div className="p-3 bg-white/20 rounded-lg">
                                <TrendingUp className="h-6 w-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Month Revenue */}
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm opacity-80">Recettes du mois</p>
                                <p className="text-2xl font-bold mt-1">
                                    {stats ? formatCurrency(stats.month_revenue) : '—'}
                                </p>
                                <p className="text-sm opacity-80 mt-1">
                                    {stats?.month_payment_count || 0} paiement(s)
                                </p>
                            </div>
                            <div className="p-3 bg-white/20 rounded-lg">
                                <DollarSign className="h-6 w-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Pending Invoices */}
                <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm opacity-80">Impayés en attente</p>
                                <p className="text-2xl font-bold mt-1">
                                    {stats ? formatCurrency(stats.pending_amount) : '—'}
                                </p>
                                <p className="text-sm opacity-80 mt-1">
                                    {stats?.pending_invoice_count || 0} facture(s)
                                </p>
                            </div>
                            <div className="p-3 bg-white/20 rounded-lg">
                                <FileText className="h-6 w-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Treasury Balance */}
                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
                    <CardContent className="p-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm opacity-80">Solde Trésorerie</p>
                                <p className="text-2xl font-bold mt-1">
                                    {stats ? formatCurrency(stats.treasury_balance) : '—'}
                                </p>
                            </div>
                            <div className="p-3 bg-white/20 rounded-lg">
                                <CreditCard className="h-6 w-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Invoices */}
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Factures Récentes</CardTitle>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.location.href = '/dashboard/finances/invoices'}
                        >
                            Voir tout
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentInvoices.length === 0 ? (
                            <p className="text-muted-foreground text-center py-4">
                                Aucune facture récente
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {recentInvoices.map((invoice) => (
                                    <div
                                        key={invoice.id}
                                        className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors cursor-pointer"
                                        onClick={() => window.location.href = `/dashboard/finances/invoices/${invoice.id}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 rounded-lg">
                                                <FileText className="h-5 w-5 text-primary" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{invoice.invoice_number}</p>
                                                <p className="text-sm text-muted-foreground">{invoice.patient_name}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold">{formatCurrency(invoice.amount)}</p>
                                            <Badge variant={statusVariants[invoice.status] || 'default'}>
                                                {invoice.status_display}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Stock Alerts */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Alertes Stock
                        </CardTitle>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.location.href = '/dashboard/finances/stock'}
                        >
                            Gérer
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {lowStockItems.length === 0 ? (
                            <p className="text-muted-foreground text-center py-4">
                                Aucune alerte de stock
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {lowStockItems.slice(0, 5).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950 rounded-lg"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Package className="h-5 w-5 text-amber-500" />
                                            <div>
                                                <p className="font-medium text-sm">{item.name}</p>
                                                <p className="text-xs text-muted-foreground">{item.type_display}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-amber-600">
                                                {item.quantity} {item.unit}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Seuil: {item.alert_threshold}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Actions Rapides</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Button
                            variant="outline"
                            className="h-auto py-4 flex flex-col gap-2"
                            onClick={() => window.location.href = '/dashboard/finances/invoices'}
                        >
                            <FileText className="h-6 w-6 text-primary" />
                            <span>Factures</span>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-auto py-4 flex flex-col gap-2"
                            onClick={() => window.location.href = '/dashboard/finances/expenses'}
                        >
                            <TrendingDown className="h-6 w-6 text-destructive" />
                            <span>Dépenses</span>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-auto py-4 flex flex-col gap-2"
                            onClick={() => window.location.href = '/dashboard/finances/stock'}
                        >
                            <Package className="h-6 w-6 text-green-500" />
                            <span>Stock</span>
                        </Button>
                        <Button
                            variant="outline"
                            className="h-auto py-4 flex flex-col gap-2"
                            onClick={() => window.location.href = '/dashboard/finances/suppliers'}
                        >
                            <Users className="h-6 w-6 text-blue-500" />
                            <span>Fournisseurs</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
