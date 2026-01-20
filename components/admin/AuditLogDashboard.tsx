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
import { toast } from "sonner"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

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
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [exporting, setExporting] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)

    const [filters, setFilters] = useState<AuditLogFilters>({
        category: "",
        search: "",
        page: 1
    })

    useEffect(() => {
        loadLogs()
    }, [filters])

    const loadLogs = async () => {
        try {
            setLoading(true)
            const response = await auditService.getLogs(filters)
            setLogs(response.results)
            setTotalCount(response.count)
        } catch (error: any) {
            if (error.response?.status === 403) {
                toast.error("Accès refusé. Réservé aux administrateurs.")
            } else {
                toast.error("Erreur lors du chargement des logs")
            }
        } finally {
            setLoading(false)
        }
    }

    const handleExport = async () => {
        try {
            setExporting(true)
            await auditService.exportToCSV(filters)
            toast.success("Export CSV téléchargé")
        } catch (error) {
            toast.error("Erreur lors de l'export")
        } finally {
            setExporting(false)
        }
    }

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
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Journal d'Audit
                        <Badge variant="secondary" className="ml-2">{totalCount} entrées</Badge>
                    </CardTitle>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExport}
                        disabled={exporting || logs.length === 0}
                    >
                        {exporting ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Download className="h-4 w-4 mr-2" />
                        )}
                        Exporter CSV
                    </Button>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3 mt-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher (utilisateur, action, IP...)"
                            value={filters.search || ""}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                            className="pl-9"
                        />
                    </div>
                    <Select
                        value={filters.category || "all"}
                        onValueChange={(v) => setFilters({ ...filters, category: v === "all" ? "" : v, page: 1 })}
                    >
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Catégorie" />
                        </SelectTrigger>
                        <SelectContent>
                            {CATEGORY_OPTIONS.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>

            <CardContent>
                {loading ? (
                    <div className="text-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                        <p className="text-muted-foreground">Chargement des logs...</p>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        Aucun log trouvé
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[150px]">Date/Heure</TableHead>
                                        <TableHead>Utilisateur</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Catégorie</TableHead>
                                        <TableHead>Cible</TableHead>
                                        <TableHead>IP</TableHead>
                                        <TableHead className="text-center">Statut</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {logs.map((log) => (
                                        <TableRow key={log.id}>
                                            <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {formatTimestamp(log.timestamp)}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <User className="h-4 w-4 text-muted-foreground" />
                                                    <div>
                                                        <div className="font-medium">{log.actor_username || "Anonyme"}</div>
                                                        {log.actor_role && (
                                                            <div className="text-xs text-muted-foreground">{log.actor_role}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">
                                                {auditService.getActionLabel(log.action)}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={CATEGORY_COLORS[log.category] || "bg-gray-500"}>
                                                    {auditService.getCategoryLabel(log.category)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="max-w-[200px] truncate" title={log.target_repr}>
                                                {log.target_repr || "-"}
                                            </TableCell>
                                            <TableCell className="font-mono text-xs">
                                                {log.ip_address || "-"}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {log.success ? (
                                                    <CheckCircle className="h-5 w-5 text-green-500 inline" />
                                                ) : (
                                                    <XCircle className="h-5 w-5 text-destructive inline" />
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-muted-foreground">
                                    Page {currentPage} sur {totalPages}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage >= totalPages}
                                    >
                                        <ChevronRight className="h-4 w-4" />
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
