"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
    FileText, Download, ChevronLeft, ChevronRight, Search, Loader2,
    CheckCircle, XCircle, Shield, Calendar, User
} from "lucide-react"
import { auditService, AuditLog, AuditLogFilters } from "@/services/audit.service"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

/**
 * AuditLogDashboard Component
 * Displays a dashboard for administrators to view and filter system audit logs.
 */

// Filter options for different activity categories
const CATEGORY_OPTIONS = [
    { value: "all", label: "Toutes catégories" },
    { value: "auth", label: "Authentification" },
    { value: "appointment", label: "Rendez-vous" },
    { value: "patient", label: "Patient" },
    { value: "document", label: "Document" },
    { value: "system", label: "Système" }
]

const CATEGORY_COLORS: Record<string, string> = {
    auth: "bg-blue-500",
    appointment: "bg-green-500",
    patient: "bg-purple-500",
    document: "bg-orange-500",
    system: "bg-gray-500"
}

export function AuditLogDashboard() {
    // Local state for storing logs and pagination data
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [exporting, setExporting] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const { toast } = useToast()

    // Filter state for the audit log query
    const [filters, setFilters] = useState<AuditLogFilters>({
        category: "",
        search: "",
        page: 1
    })

    // Load logs whenever filters change
    useEffect(() => {
        loadLogs()
    }, [filters])

// Fetches audit logs from the API based on current filters.
    const loadLogs = async () => {
        try {
            setLoading(true)
            const response = await auditService.getLogs(filters)
            setLogs(response.results)
            setTotalCount(response.count)
        } catch (error: any) {
            // Handle unauthorized access or general errors
            if (error.response?.status === 403) {
                toast({
                    variant: "destructive",
                    title: "Accès refusé",
                    description: "Réservé aux administrateurs.",
                })
            } else {
                toast({
                    variant: "destructive",
                    title: "Erreur",
                    description: "Erreur lors du chargement des logs",
                })
            }
        } finally {
            setLoading(false)
        }
    }

    // Exports the filtered audit logs to a CSV file.
    const handleExport = async () => {
        try {
            setExporting(true)
            await auditService.exportToCSV(filters)
            toast({
                title: "Succès",
                description: "Export CSV téléchargé",
            })
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors de l'export",
            })
        } finally {
            setExporting(false)
        }
    }

    // Updates the current page and triggers a new data fetch.

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage)
        setFilters({ ...filters, page: newPage })
    }

    const formatTimestamp = (timestamp: string) => {
        try {
            return format(new Date(timestamp), "dd/MM/yyyy HH:mm", { locale: fr })
        } catch {
            return timestamp
        }
    }

    const totalPages = Math.ceil(totalCount / 50)

    return (
        <Card className="glass border-none shadow-2xl animate-in delay-200">
            <CardHeader className="pb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <CardTitle className="flex items-center gap-3 text-2xl font-black">
                        <div className="p-2.5 rounded-2xl bg-primary/10 text-primary">
                            <Shield className="h-6 w-6" />
                        </div>
                        Activités Récentes
                        <Badge className="bg-primary/10 text-primary border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
                            {totalCount.toLocaleString()} Traces
                        </Badge>
                    </CardTitle>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            className="h-11 px-6 rounded-xl border-border/50 bg-white/50 font-bold gap-3 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5"
                            onClick={handleExport}
                            disabled={exporting || logs.length === 0}
                        >
                            {exporting ? (
                                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            ) : (
                                <Download className="h-4 w-4 text-primary" />
                            )}
                            Exporter (.CSV)
                        </Button>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row gap-4 mt-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Filtrer par acteur, ressource, action ou adresse IP..."
                            value={filters.search || ""}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                            className="pl-11 h-12 rounded-xl bg-white/50 border-border/50 focus:bg-white transition-all shadow-inner"
                        />
                    </div>
                    <Select
                        value={filters.category || "all"}
                        onValueChange={(v) => setFilters({ ...filters, category: v === "all" ? "" : v, page: 1 })}
                    >
                        <SelectTrigger className="w-full md:w-[240px] h-12 rounded-xl bg-white/50 border-border/50 shadow-inner">
                            <SelectValue placeholder="Toutes les catégories" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-none shadow-2xl">
                            {CATEGORY_OPTIONS.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value} className="rounded-lg">{cat.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>

            <CardContent>
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Extraction de la base de données...</p>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="py-32 text-center text-muted-foreground border-2 border-dashed border-border/50 rounded-[2rem] animate-in slide-in-from-bottom-5">
                        <FileText className="h-16 w-16 mx-auto mb-4 opacity-5" />
                        <p className="font-bold italic">Aucune trace ne correspond à vos critères de recherche.</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-3xl border border-border/50">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow className="hover:bg-transparent border-border/50">
                                        <TableHead className="w-[180px] text-[10px] uppercase font-black tracking-widest text-muted-foreground/70 pl-6">Horodatage</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Acteur</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Opération</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Classification</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Cible / Ressource</TableHead>
                                        <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70 text-right pr-6">Résultat</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.map((log) => (
                                        <TableRow key={log.id} className="group border-border/50 hover:bg-primary/5 transition-colors">
                                            <TableCell className="pl-6 py-4">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-xs font-black text-foreground tabular-nums">{formatTimestamp(log.timestamp).split(' ')[0]}</span>
                                                    <span className="text-[10px] font-bold text-muted-foreground opacity-60 tabular-nums">{formatTimestamp(log.timestamp).split(' ')[1]}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary/10 to-transparent flex items-center justify-center text-primary border border-primary/10">
                                                        <User className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <div className="font-black text-xs text-foreground">{log.actor_username || "Système"}</div>
                                                        <div className="text-[9px] font-bold text-primary/70 uppercase tracking-tighter">{log.actor_role || "INTERNAL"}</div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="inline-flex items-center h-6 px-2.5 rounded-lg bg-white border border-border/50 font-mono text-[10px] font-black text-muted-foreground shadow-sm">
                                                    {auditService.getActionLabel(log.action)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={cn(
                                                    "px-2 h-5 text-[9px] uppercase font-black tracking-widest rounded-lg border-none shadow-sm",
                                                    CATEGORY_COLORS[log.category] || "bg-gray-500"
                                                )}>
                                                    {auditService.getCategoryLabel(log.category)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-[11px] font-bold text-foreground italic opacity-80 max-w-[180px] truncate block" title={log.target_repr}>
                                                    {log.target_repr || "—"}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right pr-6">
                                                {log.success ? (
                                                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-2 h-6 text-[9px] font-black uppercase tracking-widest rounded-xl">
                                                        Success
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-none px-2 h-6 text-[9px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-rose-200">
                                                        Failure
                                                    </Badge>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-8 animate-in slide-in-from-bottom-2">
                                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 italic ml-2">
                                    Écran {currentPage} sur {totalPages}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="h-10 w-10 rounded-xl border-border/50 bg-white shadow-lg active:scale-90 transition-all disabled:opacity-30"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage >= totalPages}
                                        className="h-10 w-10 rounded-xl border-border/50 bg-white shadow-lg active:scale-90 transition-all disabled:opacity-30"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    )
}
