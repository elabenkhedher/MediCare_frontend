'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    DollarSign,
    PieChart,
    Calendar,
    FileText,
    Activity
} from 'lucide-react';
import { financeReportService, DetailedReport } from '@/services/finance.service';
import { cn } from '@/lib/utils';

// Format currency
const formatCurrency = (value: number | string) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return num.toFixed(2) + ' DT';
};

export default function DetailedFinancialReportPage() {
    const [period, setPeriod] = useState<string>('monthly');
    const [report, setReport] = useState<DetailedReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchReport();
    }, [period]);

    const fetchReport = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await financeReportService.getDetailedReport(period);
            setReport(data);
        } catch (err) {
            console.error('Failed to load financial report:', err);
            setError('Erreur lors du chargement du rapport financier détaillé');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !report) {
        return (
            <div className="p-6 space-y-6">
                <Skeleton className="h-10 w-64" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-32 rounded-3xl" />
                    ))}
                </div>
                <Skeleton className="h-96 rounded-3xl" />
            </div>
        );
    }

    return (
        <div className="space-y-10 pb-16">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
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
                            Rapport <span className="text-primary">Financier Détallé</span>
                        </h1>
                        <p className="text-muted-foreground font-medium italic mt-2">Analyse approfondie de vos flux de trésorerie.</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <Select value={period} onValueChange={setPeriod}>
                        <SelectTrigger className="w-[180px] h-12 rounded-2xl border-none shadow-xl bg-white focus:ring-primary/20">
                            <SelectValue placeholder="Période" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="daily">Aujourd'hui</SelectItem>
                            <SelectItem value="monthly">Ce Mois</SelectItem>
                            <SelectItem value="yearly">Cette Année</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {error && (
                <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl text-rose-600 font-bold flex items-center gap-3">
                    <Activity className="h-5 w-5" />
                    {error}
                </div>
            )}

            {report && (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in stagger-1">
                        <Card className="glass border-none shadow-2xl overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                                <TrendingUp className="h-20 w-20" />
                            </div>
                            <CardContent className="p-8 relative z-10">
                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600/70">Revenu Global</span>
                                <div className="text-4xl font-black text-foreground mt-2 tabular-nums">
                                    {formatCurrency(report.total_revenue)}
                                </div>
                                <div className="mt-4 flex items-center gap-2">
                                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-2 h-5 text-[9px] font-black uppercase tracking-widest rounded-lg">
                                        {report.payment_count} Paiements
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass border-none shadow-2xl overflow-hidden group">
                            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                                <TrendingDown className="h-20 w-20" />
                            </div>
                            <CardContent className="p-8 relative z-10">
                                <span className="text-[10px] font-black uppercase tracking-widest text-rose-600/70">Dépenses Totales</span>
                                <div className="text-4xl font-black text-foreground mt-2 tabular-nums">
                                    {formatCurrency(report.total_expenses)}
                                </div>
                                <div className="mt-4 flex items-center gap-2">
                                    <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none px-2 h-5 text-[9px] font-black uppercase tracking-widest rounded-lg">
                                        Flux Sortant
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className={cn(
                            "border-none shadow-2xl overflow-hidden group relative",
                            Number(report.net_profit) >= 0 ? "bg-primary text-white" : "bg-rose-600 text-white"
                        )}>
                            <div className="absolute top-0 right-0 p-6 opacity-20">
                                <DollarSign className="h-24 w-24" />
                            </div>
                            <CardContent className="p-8 relative z-10">
                                <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Bénéfice Net</span>
                                <div className="text-4xl font-black mt-2 tabular-nums">
                                    {formatCurrency(report.net_profit)}
                                </div>
                                <div className="mt-4">
                                    <p className="text-[10px] font-bold opacity-70 italic">
                                        Période du {new Date(report.start_date).toLocaleDateString()} au {new Date(report.end_date).toLocaleDateString()}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Breakdown Sections */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in delay-200">
                        {/* Revenue Breakdown */}
                        <Card className="glass border-none shadow-2xl overflow-hidden">
                            <CardHeader className="pb-6">
                                <CardTitle className="flex items-center gap-3 text-xl font-bold">
                                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                                        <TrendingUp className="h-5 w-5" />
                                    </div>
                                    Répartition des Revenus
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {Object.entries(report.payment_breakdown).length === 0 ? (
                                    <p className="text-center py-10 text-muted-foreground italic">Aucun revenu pour cette période.</p>
                                ) : (
                                    Object.entries(report.payment_breakdown).map(([method, amount], index) => {
                                        const percentage = (parseFloat(amount) / Number(report.total_revenue)) * 100;
                                        return (
                                            <div key={method} className="space-y-2">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-sm font-bold text-foreground">{method}</span>
                                                    <span className="text-sm font-black text-primary tabular-nums">{formatCurrency(amount)}</span>
                                                </div>
                                                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-emerald-500 rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </CardContent>
                        </Card>

                        {/* Expense Breakdown */}
                        <Card className="glass border-none shadow-2xl overflow-hidden">
                            <CardHeader className="pb-6">
                                <CardTitle className="flex items-center gap-3 text-xl font-bold">
                                    <div className="p-2 rounded-xl bg-rose-100 text-rose-600">
                                        <TrendingDown className="h-5 w-5" />
                                    </div>
                                    Répartition des Dépenses
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {Object.entries(report.expense_breakdown).length === 0 ? (
                                    <p className="text-center py-10 text-muted-foreground italic">Aucune dépense pour cette période.</p>
                                ) : (
                                    Object.entries(report.expense_breakdown).map(([category, amount], index) => {
                                        const percentage = (parseFloat(amount) / Number(report.total_expenses)) * 100;
                                        return (
                                            <div key={category} className="space-y-2">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-sm font-bold text-foreground">{category}</span>
                                                    <span className="text-sm font-black text-rose-600 tabular-nums">{formatCurrency(amount)}</span>
                                                </div>
                                                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-rose-500 rounded-full"
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Stats Summary */}
                    <Card className="glass border-none shadow-2xl">
                        <CardContent className="p-10">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                                <div className="text-center space-y-2">
                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Factures</p>
                                    <p className="text-2xl font-black text-foreground">{report.invoice_count}</p>
                                </div>
                                <div className="text-center space-y-2">
                                    <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                                        <Activity className="h-6 w-6" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Transactions</p>
                                    <p className="text-2xl font-black text-foreground">{report.payment_count}</p>
                                </div>
                                <div className="text-center space-y-2">
                                    <div className="h-12 w-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                                        <Calendar className="h-6 w-6" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Période</p>
                                    <p className="text-sm font-black text-foreground uppercase tracking-tighter">
                                        {report.period === 'daily' ? 'Journalier' : report.period === 'monthly' ? 'Mensuel' : 'Annuel'}
                                    </p>
                                </div>
                                <div className="text-center space-y-2">
                                    <div className="h-12 w-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
                                        <PieChart className="h-6 w-6" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rentabilité</p>
                                    <p className="text-2xl font-black text-foreground">
                                        {report.total_revenue > 0 ? ((Number(report.net_profit) / Number(report.total_revenue)) * 100).toFixed(1) : 0}%
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
