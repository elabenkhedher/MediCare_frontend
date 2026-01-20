"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Edit, Calendar, Clock } from "lucide-react"
import { appointmentService, DoctorAvailability } from "@/services/appointment.service"
import { useToast } from "@/components/ui/use-toast"

const DAYS_OF_WEEK = [
    { value: "0", label: "Lundi" },
    { value: "1", label: "Mardi" },
    { value: "2", label: "Mercredi" },
    { value: "3", label: "Jeudi" },
    { value: "4", label: "Vendredi" },
    { value: "5", label: "Samedi" },
    { value: "6", label: "Dimanche" },
]

interface AvailabilityManagerProps {
    doctorId?: number
}

export function DoctorAvailabilityManager({ doctorId }: AvailabilityManagerProps) {
    const { toast } = useToast()
    const [availabilities, setAvailabilities] = useState<DoctorAvailability[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)

    const [formData, setFormData] = useState({
        day_of_week: "",
        specific_date: "",
        start_time: "09:00",
        end_time: "17:00",
        slot_duration: 30,
        is_active: true,
    })

    const fetchAvailabilities = async () => {
        try {
            setLoading(true)
            const data = await appointmentService.getAvailabilities(doctorId)
            setAvailabilities(data)
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de charger les disponibilités",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAvailabilities()
    }, [doctorId])

    const resetForm = () => {
        setFormData({
            day_of_week: "",
            specific_date: "",
            start_time: "09:00",
            end_time: "17:00",
            slot_duration: 30,
            is_active: true,
        })
        setEditingId(null)
    }

    const handleSubmit = async () => {
        try {
            const data: Partial<DoctorAvailability> = {
                start_time: formData.start_time,
                end_time: formData.end_time,
                slot_duration: formData.slot_duration,
                is_active: formData.is_active,
            }

            if (formData.specific_date) {
                data.specific_date = formData.specific_date
                data.day_of_week = null
            } else if (formData.day_of_week) {
                data.day_of_week = parseInt(formData.day_of_week)
                data.specific_date = null
            } else {
                toast({
                    title: "Erreur",
                    description: "Veuillez sélectionner un jour ou une date spécifique",
                    variant: "destructive"
                })
                return
            }

            if (doctorId) {
                data.doctor = doctorId
            }

            if (editingId) {
                await appointmentService.updateAvailability(editingId, data)
                toast({ title: "Succès", description: "Disponibilité mise à jour" })
            } else {
                await appointmentService.createAvailability(data)
                toast({ title: "Succès", description: "Disponibilité créée" })
            }

            setIsDialogOpen(false)
            resetForm()
            fetchAvailabilities()
        } catch (error: any) {
            toast({
                title: "Erreur",
                description: error.response?.data?.detail || "Erreur lors de l'enregistrement",
                variant: "destructive"
            })
        }
    }

    const handleEdit = (availability: DoctorAvailability) => {
        setFormData({
            day_of_week: availability.day_of_week?.toString() || "",
            specific_date: availability.specific_date || "",
            start_time: availability.start_time,
            end_time: availability.end_time,
            slot_duration: availability.slot_duration,
            is_active: availability.is_active,
        })
        setEditingId(availability.id)
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Supprimer cette disponibilité ?")) return
        try {
            await appointmentService.deleteAvailability(id)
            toast({ title: "Succès", description: "Disponibilité supprimée" })
            fetchAvailabilities()
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de supprimer",
                variant: "destructive"
            })
        }
    }

    const getDayLabel = (dayOfWeek: number | null) => {
        if (dayOfWeek === null) return "-"
        return DAYS_OF_WEEK.find(d => d.value === dayOfWeek.toString())?.label || "-"
    }

    if (loading) return <div className="p-4">Chargement...</div>

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Gestion des Disponibilités
                </CardTitle>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Ajouter
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingId ? "Modifier la disponibilité" : "Nouvelle disponibilité"}
                            </DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Jour récurrent</Label>
                                    <Select
                                        value={formData.day_of_week}
                                        onValueChange={(v) => setFormData({ ...formData, day_of_week: v, specific_date: "" })}
                                        disabled={!!formData.specific_date}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Choisir un jour" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {DAYS_OF_WEEK.map((day) => (
                                                <SelectItem key={day.value} value={day.value}>
                                                    {day.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>Ou date spécifique</Label>
                                    <Input
                                        type="date"
                                        value={formData.specific_date}
                                        onChange={(e) => setFormData({ ...formData, specific_date: e.target.value, day_of_week: "" })}
                                        disabled={!!formData.day_of_week}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Heure de début</Label>
                                    <Input
                                        type="time"
                                        value={formData.start_time}
                                        onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label>Heure de fin</Label>
                                    <Input
                                        type="time"
                                        value={formData.end_time}
                                        onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label>Durée des créneaux (minutes)</Label>
                                <Select
                                    value={formData.slot_duration.toString()}
                                    onValueChange={(v) => setFormData({ ...formData, slot_duration: parseInt(v) })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="15">15 min</SelectItem>
                                        <SelectItem value="30">30 min</SelectItem>
                                        <SelectItem value="45">45 min</SelectItem>
                                        <SelectItem value="60">60 min</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={formData.is_active}
                                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                                />
                                <Label>Actif</Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                Annuler
                            </Button>
                            <Button onClick={handleSubmit}>
                                {editingId ? "Mettre à jour" : "Créer"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Jour / Date</TableHead>
                            <TableHead>Horaires</TableHead>
                            <TableHead>Durée créneaux</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {availabilities.length > 0 ? availabilities.map((avail) => (
                            <TableRow key={avail.id}>
                                <TableCell>
                                    {avail.specific_date
                                        ? new Date(avail.specific_date).toLocaleDateString("fr-FR")
                                        : getDayLabel(avail.day_of_week)
                                    }
                                </TableCell>
                                <TableCell>
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {avail.start_time} - {avail.end_time}
                                    </span>
                                </TableCell>
                                <TableCell>{avail.slot_duration} min</TableCell>
                                <TableCell>
                                    <Badge variant={avail.is_active ? "default" : "secondary"}>
                                        {avail.is_active ? "Actif" : "Inactif"}
                                    </Badge>
                                </TableCell>
                                <TableCell className="flex gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(avail)}>
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(avail.id)}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                                    Aucune disponibilité configurée
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
