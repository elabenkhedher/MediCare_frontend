"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Plus, CalendarOff, Loader2 } from "lucide-react"
import { availabilityService, DoctorTimeOff, TimeOffFormData } from "@/services/availability.service"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const REASON_OPTIONS = [
    { value: "vacation", label: "Vacances" },
    { value: "sick_leave", label: "Maladie" },
    { value: "personal", label: "Personnel" },
    { value: "conference", label: "Conférence" },
    { value: "other", label: "Autre" }
]

const REASON_COLORS: Record<string, string> = {
    vacation: "bg-blue-500",
    sick_leave: "bg-red-500",
    personal: "bg-purple-500",
    conference: "bg-green-500",
    other: "bg-gray-500"
}

export function TimeOffManager() {
    const [timeOffs, setTimeOffs] = useState<DoctorTimeOff[]>([])
    const [loading, setLoading] = useState(true)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const { toast } = useToast()

    const [form, setForm] = useState<TimeOffFormData>({
        start_date: "",
        end_date: "",
        reason: "vacation",
        notes: "",
        is_all_day: true
    })

    useEffect(() => {
        loadTimeOffs()
    }, [])

    const loadTimeOffs = async () => {
        try {
            setLoading(true)
            const data = await availabilityService.getTimeOffs()
            setTimeOffs(data)
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors du chargement des absences",
            })
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        try {
            setSaving(true)
            await availabilityService.createTimeOff(form)
            toast({
                title: "Succès",
                description: "Absence ajoutée",
            })
            setDialogOpen(false)
            resetForm()
            loadTimeOffs()
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: error.response?.data?.non_field_errors?.[0] || "Erreur lors de la sauvegarde",
            })
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Supprimer cette absence ?")) return
        try {
            await availabilityService.deleteTimeOff(id)
            toast({
                title: "Succès",
                description: "Absence supprimée",
            })
            loadTimeOffs()
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors de la suppression",
            })
        }
    }

    const resetForm = () => {
        setForm({
            start_date: "",
            end_date: "",
            reason: "vacation",
            notes: "",
            is_all_day: true
        })
    }

    const formatDate = (dateStr: string) => {
        try {
            return format(new Date(dateStr), "dd MMM yyyy", { locale: fr })
        } catch {
            return dateStr
        }
    }

    return (
        <Card className="glass border-none shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <CalendarOff className="h-32 w-32 -rotate-12" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
                <CardTitle className="flex items-center gap-3 text-xl font-bold">
                    <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                        <CalendarOff className="h-5 w-5" />
                    </div>
                    Gestion des Absences
                </CardTitle>
                <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="h-10 px-4 rounded-xl shadow-lg shadow-orange-200 transition-all hover:scale-105 active:scale-95 gap-2 font-bold bg-orange-600 hover:bg-orange-700">
                            <Plus className="h-4 w-4" />
                            Déclarer une absence
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="glass border-none shadow-2xl rounded-3xl">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold">Planifier une Absence</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 py-6 font-medium">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Date de début
                                    <Input
                                        type="date"
                                        value={form.start_date}
                                        onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                                        className="h-11 rounded-xl bg-white/50 border-border/50 mt-1"
                                    />
                                </div>
                                <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Date de fin
                                    <Input
                                        type="date"
                                        value={form.end_date}
                                        onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                                        className="h-11 rounded-xl bg-white/50 border-border/50 mt-1"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Motif de l'absence
                                <Select
                                    value={form.reason}
                                    onValueChange={(v) => setForm({ ...form, reason: v })}
                                >
                                    <SelectTrigger className="h-11 rounded-xl bg-white/50 border-border/50 mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        {REASON_OPTIONS.map((reason) => (
                                            <SelectItem key={reason.value} value={reason.value}>
                                                {reason.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-white/30 rounded-2xl border border-border/50">
                                <Label className="font-bold text-sm">Journée complète</Label>
                                <Switch
                                    checked={form.is_all_day}
                                    onCheckedChange={(checked) => setForm({ ...form, is_all_day: checked })}
                                    className="data-[state=checked]:bg-orange-600"
                                />
                            </div>
                            {!form.is_all_day && (
                                <div className="grid grid-cols-2 gap-4 animate-in">
                                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Heure début
                                        <Input
                                            type="time"
                                            value={form.start_time || ""}
                                            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                                            className="h-11 rounded-xl bg-white/50 border-border/50 mt-1"
                                        />
                                    </div>
                                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Heure fin
                                        <Input
                                            type="time"
                                            value={form.end_time || ""}
                                            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                                            className="h-11 rounded-xl bg-white/50 border-border/50 mt-1"
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Commentaires personnels
                                <Textarea
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Précisons ou consignes pour le secrétariat..."
                                    className="rounded-xl bg-white/50 border-border/50 mt-1 min-h-[100px]"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleSubmit} disabled={saving || !form.start_date || !form.end_date} className="w-full h-12 rounded-2xl font-black bg-orange-600 hover:bg-orange-700 shadow-xl shadow-orange-100 transition-all hover:translate-y-[-1px]">
                                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                Valider la période d'absence
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent className="relative z-10">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-orange-500 opacity-20" />
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse font-medium">Actualisation des congés...</p>
                    </div>
                ) : timeOffs.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground border-2 border-dashed border-border/50 rounded-3xl">
                        <CalendarOff className="h-12 w-12 mx-auto mb-4 opacity-10" />
                        <p className="font-bold italic text-sm">Aucune absence n'est planifiée à ce jour.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent border-border/50">
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground w-[200px]">Période</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Type & Raison</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Notes</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground text-right w-[80px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {timeOffs.map((to) => (
                                    <TableRow key={to.id} className="group border-border/50 hover:bg-orange-50/30 transition-colors">
                                        <TableCell className="font-bold text-sm">
                                            <div className="flex flex-col gap-0.5">
                                                <span>{formatDate(to.start_date)}</span>
                                                {to.start_date !== to.end_date && (
                                                    <span className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter opacity-50">au {formatDate(to.end_date)}</span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1.5">
                                                <Badge className={cn("px-2 h-5 text-[9px] uppercase font-black tracking-widest rounded-lg border-none shadow-sm", REASON_COLORS[to.reason] || "bg-gray-500")}>
                                                    {REASON_OPTIONS.find(r => r.value === to.reason)?.label || to.reason}
                                                </Badge>
                                                <div className="text-[10px] font-bold text-muted-foreground italic pl-1 opacity-70">
                                                    {to.is_all_day ? "Durée: Journée complète" : `Horaire: ${to.start_time} - ${to.end_time}`}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-[200px]">
                                            <p className="text-xs text-muted-foreground leading-relaxed italic truncate">
                                                {to.notes || "—"}
                                            </p>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(to.id)} className="h-9 w-9 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
