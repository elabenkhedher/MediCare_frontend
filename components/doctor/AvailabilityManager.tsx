"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Plus, Calendar, Clock, Loader2, Edit } from "lucide-react"
import { availabilityService, DoctorAvailability, AvailabilityFormData } from "@/services/availability.service"
import { toast } from "sonner"

const DAY_OPTIONS = [
    { value: "0", label: "Lundi" },
    { value: "1", label: "Mardi" },
    { value: "2", label: "Mercredi" },
    { value: "3", label: "Jeudi" },
    { value: "4", label: "Vendredi" },
    { value: "5", label: "Samedi" },
    { value: "6", label: "Dimanche" }
]

export function AvailabilityManager() {
    const [availabilities, setAvailabilities] = useState<DoctorAvailability[]>([])
    const [loading, setLoading] = useState(true)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [saving, setSaving] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)

    const [form, setForm] = useState<AvailabilityFormData>({
        day_of_week: 0,
        specific_date: null,
        start_time: "09:00",
        end_time: "17:00",
        slot_duration: 30,
        is_active: true
    })

    useEffect(() => {
        loadAvailabilities()
    }, [])

    const loadAvailabilities = async () => {
        try {
            setLoading(true)
            const data = await availabilityService.getAvailabilities()
            setAvailabilities(data)
        } catch (error) {
            toast.error("Erreur lors du chargement des disponibilités")
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        try {
            setSaving(true)
            if (editingId) {
                await availabilityService.updateAvailability(editingId, form)
                toast.success("Disponibilité modifiée")
            } else {
                await availabilityService.createAvailability(form)
                toast.success("Disponibilité ajoutée")
            }
            setDialogOpen(false)
            resetForm()
            loadAvailabilities()
        } catch (error: any) {
            toast.error(error.response?.data?.non_field_errors?.[0] || "Erreur lors de la sauvegarde")
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Supprimer cette disponibilité ?")) return
        try {
            await availabilityService.deleteAvailability(id)
            toast.success("Disponibilité supprimée")
            loadAvailabilities()
        } catch (error) {
            toast.error("Erreur lors de la suppression")
        }
    }

    const handleEdit = (avail: DoctorAvailability) => {
        setEditingId(avail.id)
        setForm({
            day_of_week: avail.day_of_week,
            specific_date: avail.specific_date,
            start_time: avail.start_time,
            end_time: avail.end_time,
            slot_duration: avail.slot_duration,
            is_active: avail.is_active
        })
        setDialogOpen(true)
    }

    const resetForm = () => {
        setEditingId(null)
        setForm({
            day_of_week: 0,
            specific_date: null,
            start_time: "09:00",
            end_time: "17:00",
            slot_duration: 30,
            is_active: true
        })
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Mes Disponibilités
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
                            <DialogTitle>{editingId ? "Modifier" : "Nouvelle"} Disponibilité</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Jour de la semaine</Label>
                                <Select
                                    value={form.day_of_week?.toString() || ""}
                                    onValueChange={(v) => setForm({ ...form, day_of_week: parseInt(v) })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner un jour" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DAY_OPTIONS.map((day) => (
                                            <SelectItem key={day.value} value={day.value}>{day.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Début</Label>
                                    <Input
                                        type="time"
                                        value={form.start_time}
                                        onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Fin</Label>
                                    <Input
                                        type="time"
                                        value={form.end_time}
                                        onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Durée des créneaux (min)</Label>
                                <Select
                                    value={form.slot_duration?.toString() || "30"}
                                    onValueChange={(v) => setForm({ ...form, slot_duration: parseInt(v) })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="15">15 min</SelectItem>
                                        <SelectItem value="20">20 min</SelectItem>
                                        <SelectItem value="30">30 min</SelectItem>
                                        <SelectItem value="45">45 min</SelectItem>
                                        <SelectItem value="60">60 min</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    checked={form.is_active}
                                    onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                                />
                                <Label>Actif</Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                            <Button onClick={handleSubmit} disabled={saving}>
                                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                {editingId ? "Modifier" : "Créer"}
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
                ) : availabilities.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        Aucune disponibilité configurée
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Jour</TableHead>
                                <TableHead>Horaires</TableHead>
                                <TableHead>Durée</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {availabilities.map((avail) => (
                                <TableRow key={avail.id}>
                                    <TableCell className="font-medium">
                                        {availabilityService.getDayName(avail.day_of_week || 0)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {avail.start_time} - {avail.end_time}
                                        </div>
                                    </TableCell>
                                    <TableCell>{avail.slot_duration} min</TableCell>
                                    <TableCell>
                                        <Badge variant={avail.is_active ? "default" : "secondary"}>
                                            {avail.is_active ? "Actif" : "Inactif"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(avail)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(avail.id)}>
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
