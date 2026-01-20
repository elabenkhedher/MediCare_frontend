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
import { toast } from "sonner"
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
            toast.error("Erreur lors du chargement des absences")
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        try {
            setSaving(true)
            await availabilityService.createTimeOff(form)
            toast.success("Absence ajoutée")
            setDialogOpen(false)
            resetForm()
            loadTimeOffs()
        } catch (error: any) {
            toast.error(error.response?.data?.non_field_errors?.[0] || "Erreur lors de la sauvegarde")
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Supprimer cette absence ?")) return
        try {
            await availabilityService.deleteTimeOff(id)
            toast.success("Absence supprimée")
            loadTimeOffs()
        } catch (error) {
            toast.error("Erreur lors de la suppression")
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
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <CalendarOff className="h-5 w-5" />
                    Mes Absences
                </CardTitle>
                <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Ajouter
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Nouvelle Absence</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Date de début</Label>
                                    <Input
                                        type="date"
                                        value={form.start_date}
                                        onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Date de fin</Label>
                                    <Input
                                        type="date"
                                        value={form.end_date}
                                        onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Raison</Label>
                                <Select
                                    value={form.reason}
                                    onValueChange={(v) => setForm({ ...form, reason: v })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {REASON_OPTIONS.map((reason) => (
                                            <SelectItem key={reason.value} value={reason.value}>
                                                {reason.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    checked={form.is_all_day}
                                    onCheckedChange={(checked) => setForm({ ...form, is_all_day: checked })}
                                />
                                <Label>Journée complète</Label>
                            </div>
                            {!form.is_all_day && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Heure début</Label>
                                        <Input
                                            type="time"
                                            value={form.start_time || ""}
                                            onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Heure fin</Label>
                                        <Input
                                            type="time"
                                            value={form.end_time || ""}
                                            onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label>Notes (optionnel)</Label>
                                <Textarea
                                    value={form.notes}
                                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Notes additionnelles..."
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                            <Button onClick={handleSubmit} disabled={saving || !form.start_date || !form.end_date}>
                                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                Créer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                    </div>
                ) : timeOffs.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        Aucune absence planifiée
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Période</TableHead>
                                <TableHead>Raison</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Notes</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {timeOffs.map((to) => (
                                <TableRow key={to.id}>
                                    <TableCell className="font-medium">
                                        {formatDate(to.start_date)}
                                        {to.start_date !== to.end_date && ` → ${formatDate(to.end_date)}`}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={REASON_COLORS[to.reason] || "bg-gray-500"}>
                                            {REASON_OPTIONS.find(r => r.value === to.reason)?.label || to.reason}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {to.is_all_day ? "Journée" : `${to.start_time} - ${to.end_time}`}
                                    </TableCell>
                                    <TableCell className="max-w-[200px] truncate">
                                        {to.notes || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(to.id)}>
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    )
}
