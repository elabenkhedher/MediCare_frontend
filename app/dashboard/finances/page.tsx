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
    Users,
    BarChart3,
    PieChart,
    Minus,
    Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { financeReportService, invoiceService, stockService, financeService, MonthlyRevenueItem, DoctorRevenueItem, ExpenseCategoryItem, MoMComparison, ProfitableActItem } from '@/services/finance.service';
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
    const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenueItem[]>([]);
    const [doctorRevenue, setDoctorRevenue] = useState<DoctorRevenueItem[]>([]);
    const [profitableActs, setProfitableActs] = useState<ProfitableActItem[]>([]);
    const [momComparison, setMomComparison] = useState<MoMComparison | null>(null);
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
            const [statsResult, invoicesResult, stockResult, monthlyResult, doctorsResult, momResult, actsResult] = await Promise.allSettled([
                financeReportService.getStats(),
                invoiceService.getAll(),
                stockService.getAlerts(),
                financeService.getMonthlyRevenue(),
                financeService.getRevenueByDoctor('monthly'),
                financeService.getMoMComparison(),
                financeService.getProfitableActs()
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

            // Handle analytics
            if (monthlyResult.status === 'fulfilled') {
                setMonthlyRevenue(monthlyResult.value);
            }
            if (doctorsResult.status === 'fulfilled') {
                setDoctorRevenue(doctorsResult.value);
            }
            if (momResult.status === 'fulfilled') {
                setMomComparison(momResult.value);
            }
            if (actsResult.status === 'fulfilled') {
                setProfitableActs(actsResult.value);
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
        <div className="space-y-10 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                        Performance <span className="text-primary">Financière</span>
                    </h1>
                    <p className="text-muted-foreground font-medium italic mt-2">Vue d'ensemble de la santé économique de votre cabinet.</p>
                </div>
                <Button
                    onClick={() => window.location.href = '/dashboard/finances/invoices'}
                    className="h-12 px-6 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-bold"
                >
                    <FileText className="h-5 w-5" />
                    Consulter les Reçus
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in stagger-2">
                {/* Today's Revenue */}
                <Card className="glass border-none shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="h-20 w-20 rotate-12" />
                    </div>
                    <CardContent className="p-6 relative z-10">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary/70">Aujourd'hui</span>
                            <div className="text-3xl font-black text-foreground tabular-nums">
                                {stats ? formatCurrency(stats.today_revenue) : '—'}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-2 h-5 text-[9px] font-black uppercase tracking-widest rounded-lg">
                                    {stats?.today_payment_count || 0} Paiements
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Month Revenue */}
                <Card className="glass border-none shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <DollarSign className="h-20 w-20 rotate-12" />
                    </div>
                    <CardContent className="p-6 relative z-10">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600/70">Ce Mois</span>
                            <div className="text-3xl font-black text-foreground tabular-nums">
                                {stats ? formatCurrency(stats.month_revenue) : '—'}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-2 h-5 text-[9px] font-black uppercase tracking-widest rounded-lg">
                                    {stats?.month_payment_count || 0} Opérations
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Pending Invoices */}
                <Card className="glass border-none shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <AlertTriangle className="h-20 w-20 rotate-12" />
                    </div>
                    <CardContent className="p-6 relative z-10">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-600/70">Impayés</span>
                            <div className="text-3xl font-black text-foreground tabular-nums text-amber-600">
                                {stats ? formatCurrency(stats.pending_amount) : '—'}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none px-2 h-5 text-[9px] font-black uppercase tracking-widest rounded-lg">
                                    {stats?.pending_invoice_count || 0} Reçus
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Treasury Balance */}
                <Card className="glass border-none shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <CreditCard className="h-20 w-20 rotate-12" />
                    </div>
                    <CardContent className="p-6 relative z-10">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-purple-600/70">Trésorerie</span>
                            <div className="text-3xl font-black text-foreground tabular-nums">
                                {stats ? formatCurrency(stats.treasury_balance) : '—'}
                            </div>
                            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 border-none px-2 h-5 text-[9px] font-black uppercase tracking-widest rounded-lg w-fit mt-2">
                                Solde Actuel
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in delay-200">
                {/* Recent Invoices */}
                <Card className="lg:col-span-2 glass border-none shadow-2xl overflow-hidden">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="flex items-center gap-3 text-xl font-bold">
                            <div className="p-2 rounded-xl bg-primary/10 text-primary">
                                <FileText className="h-5 w-5" />
                            </div>
                            Flux de Facturation
                        </CardTitle>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 px-4 rounded-xl font-bold hover:bg-primary/5 hover:text-primary transition-all"
                            onClick={() => window.location.href = '/dashboard/finances/invoices'}
                        >
                            Tout gérer
                        </Button>
                    </CardHeader>
                    <CardContent>
                        {recentInvoices.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic font-medium">
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-5" />
                                <p>Aucun mouvement récent détecté.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentInvoices.map((invoice) => (
                                    <div
                                        key={invoice.id}
                                        className="group flex items-center justify-between p-4 bg-white/40 hover:bg-primary/5 border border-border/50 rounded-2xl transition-all cursor-pointer"
                                        onClick={() => window.location.href = `/dashboard/finances/invoices/${invoice.id}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary font-black border border-primary/10 group-hover:scale-105 transition-transform">
                                                {invoice.patient_name[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-foreground">{invoice.patient_name}</p>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{invoice.invoice_number}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-foreground tabular-nums">{formatCurrency(invoice.amount)}</p>
                                            <Badge
                                                className={cn(
                                                    "px-2 h-5 text-[9px] uppercase font-black tracking-widest rounded-lg border-none shadow-sm mt-1",
                                                    invoice.status === "paid" ? "bg-emerald-100 text-emerald-700" :
                                                        invoice.status === "pending" ? "bg-amber-100 text-amber-700" :
                                                            invoice.status === "cancelled" ? "bg-rose-100 text-rose-700" : "bg-muted text-muted-foreground"
                                                )}
                                            >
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
                <Card className="glass border-none shadow-2xl relative overflow-hidden bg-rose-50/20 backdrop-blur-xl">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="flex items-center gap-3 text-xl font-bold">
                            <div className="p-2 rounded-xl bg-rose-100 text-rose-600">
                                <AlertTriangle className="h-5 w-5" />
                            </div>
                            Alertes de Rupture
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {lowStockItems.length === 0 ? (
                            <div className="py-20 text-center text-muted-foreground italic font-medium">
                                <Package className="h-12 w-12 mx-auto mb-4 opacity-5" />
                                <p>Inventaire optimal.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {lowStockItems.slice(0, 5).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between p-4 bg-white/60 border border-rose-100 rounded-2xl transition-all"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
                                                <Package className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-xs text-foreground truncate max-w-[120px]">{item.name}</p>
                                                <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">{item.type_display}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-black text-rose-600 tabular-nums">
                                                {item.quantity} <span className="text-[10px] font-medium text-muted-foreground uppercase">{item.unit}</span>
                                            </div>
                                            <p className="text-[8px] font-bold text-muted-foreground/60 uppercase tracking-tighter">
                                                Seuil: {item.alert_threshold}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                                <Button
                                    className="w-full h-11 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-100 mt-4 transition-all active:scale-95"
                                    onClick={() => window.location.href = '/dashboard/finances/stock'}
                                >
                                    Gérer l'Inventaire
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Analytics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in delay-300">
                {/* Monthly Revenue Chart */}
                <Card className="glass border-none shadow-2xl overflow-hidden">
                    <CardHeader className="pb-6">
                        <CardTitle className="flex items-center gap-3 text-xl font-bold">
                            <div className="p-2 rounded-xl bg-primary/10 text-primary">
                                <BarChart3 className="h-5 w-5" />
                            </div>
                            Croissance Mensuelle
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end gap-2 h-64 px-2">
                            {monthlyRevenue.map((item) => {
                                const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue), 1);
                                const height = (item.revenue / maxRevenue) * 100;
                                return (
                                    <div key={item.month} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                                        <div className="absolute top-[-30px] opacity-0 group-hover:opacity-100 transition-all bg-foreground text-background text-[10px] px-2 py-1 rounded font-bold pointer-events-none transform translate-y-2 group-hover:translate-y-0 shadow-lg">
                                            {item.revenue.toLocaleString()} DT
                                        </div>
                                        <div
                                            className="w-full bg-gradient-to-t from-primary/80 to-primary/20 rounded-t-lg group-hover:from-primary transition-all duration-500 shadow-lg shadow-primary/5"
                                            style={{ height: `${height}%`, minHeight: item.revenue > 0 ? '4px' : '0' }}
                                        />
                                        <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground/60 mt-3 rotate-45 origin-left h-8">
                                            {item.label.split(' ')[0]}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Performance & Distributions */}
                <Card className="glass border-none shadow-2xl overflow-hidden">
                    <CardHeader className="pb-6">
                        <CardTitle className="flex items-center gap-3 text-xl font-bold">
                            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                                {momComparison?.trend === 'up' ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                            </div>
                            Indicateurs de Performance
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        {/* MoM KPI */}
                        <div className={cn(
                            "p-6 rounded-3xl border shadow-inner transition-all overflow-hidden relative",
                            momComparison?.trend === 'up' ? "bg-emerald-50/30 border-emerald-100" : "bg-rose-50/30 border-rose-100"
                        )}>
                            <div className="relative z-10 flex justify-between items-center">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Variation Périodique</span>
                                    <p className="text-xs font-bold text-muted-foreground italic">{momComparison?.current_month} vs {momComparison?.previous_month}</p>
                                </div>
                                <span className={cn(
                                    "text-4xl font-black tabular-nums tracking-tighter",
                                    momComparison?.trend === 'up' ? "text-emerald-600" : "text-rose-600"
                                )}>
                                    {momComparison?.trend === 'up' ? '+' : ''}{momComparison?.change_percent || 0}%
                                </span>
                            </div>
                            <div className={cn(
                                "absolute right-[-10px] bottom-[-20px] opacity-10",
                                momComparison?.trend === 'up' ? "text-emerald-600" : "text-rose-600"
                            )}>
                                {momComparison?.trend === 'up' ? <TrendingUp className="h-32 w-32" /> : <TrendingDown className="h-32 w-32" />}
                            </div>
                        </div>

                        {/* Distribution Grid */}
                        <div className="grid grid-cols-2 gap-6">
                            {/* Top Doctors */}
                            <div className="space-y-4">
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary/70 border-b border-primary/10 pb-2">Top Performeurs</p>
                                <div className="space-y-3">
                                    {doctorRevenue.slice(0, 3).map((doc, index) => (
                                        <div key={doc.doctor_id} className="flex flex-col gap-1">
                                            <div className="flex justify-between items-end">
                                                <span className="text-[11px] font-bold text-foreground">Dr. {doc.doctor_name.split(' ').pop()}</span>
                                                <span className="text-[11px] font-black text-primary tabular-nums">{doc.total_revenue.toLocaleString()}</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary/40 rounded-full"
                                                    style={{ width: `${(doc.total_revenue / Math.max(...doctorRevenue.map(d => d.total_revenue))) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Profitable Acts */}
                            <div className="space-y-4">
                                <p className="text-[10px] font-black uppercase tracking-widest text-orange-600/70 border-b border-orange-600/10 pb-2">Actes Rentables</p>
                                <div className="space-y-3">
                                    {profitableActs.slice(0, 3).map((act, index) => (
                                        <div key={act.act_id} className="flex flex-col gap-1">
                                            <div className="flex justify-between items-end">
                                                <span className="text-[10px] font-bold text-muted-foreground truncate max-w-[80px]">{act.act_name}</span>
                                                <span className="text-[11px] font-black text-orange-600 tabular-nums">{act.total_revenue.toLocaleString()}</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-orange-400 rounded-full"
                                                    style={{ width: `${(act.total_revenue / Math.max(...profitableActs.map(a => a.total_revenue))) * 100}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card className="glass border-none shadow-2xl relative overflow-hidden group">
                <CardHeader>
                    <CardTitle className="text-xl font-bold flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <Plus className="h-5 w-5" />
                        </div>
                        Actions d'Exploitation
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { label: 'Rapports', icon: BarChart3, color: 'text-purple-600', path: '/dashboard/finances/reports' },
                            { label: 'Reçus Paiement', icon: FileText, color: 'text-primary', path: '/dashboard/finances/invoices' },
                            { label: 'Dépenses', icon: TrendingDown, color: 'text-rose-600', path: '/dashboard/finances/expenses' },
                            { label: 'Stock', icon: Package, color: 'text-emerald-600', path: '/dashboard/finances/stock' },
                            { label: 'Fournisseurs', icon: Users, color: 'text-blue-600', path: '/dashboard/finances/suppliers' }
                        ].map((action, i) => (
                            <Button
                                key={i}
                                variant="outline"
                                className="h-28 rounded-3xl border-border/50 bg-white/40 hover:bg-white/80 hover:scale-105 active:scale-95 transition-all flex flex-col gap-3 shadow-lg shadow-transparent hover:shadow-black/5"
                                onClick={() => window.location.href = action.path}
                            >
                                <div className={cn("p-3 rounded-2xl bg-muted/50", action.color)}>
                                    <action.icon className="h-6 w-6" />
                                </div>
                                <span className="font-black text-[11px] uppercase tracking-widest whitespace-nowrap">{action.label}</span>
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
