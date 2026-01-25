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
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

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
    const { toast } = useToast()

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
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors du chargement des disponibilités",
            })
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        try {
            setSaving(true)
            if (editingId) {
                await availabilityService.updateAvailability(editingId, form)
                toast({
                    title: "Succès",
                    description: "Disponibilité modifiée",
                })
            } else {
                await availabilityService.createAvailability(form)
                toast({
                    title: "Succès",
                    description: "Disponibilité ajoutée",
                })
            }
            setDialogOpen(false)
            resetForm()
            loadAvailabilities()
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
        if (!confirm("Supprimer cette disponibilité ?")) return
        try {
            await availabilityService.deleteAvailability(id)
            toast({
                title: "Succès",
                description: "Disponibilité supprimée",
            })
            loadAvailabilities()
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors de la suppression",
            })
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
        <Card className="glass border-none shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Calendar className="h-32 w-32 rotate-12" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
                <CardTitle className="flex items-center gap-3 text-xl font-bold">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                        <Calendar className="h-5 w-5" />
                    </div>
                    Planning de Travail
                </CardTitle>
                <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="h-10 px-4 rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-2 font-bold">
                            <Plus className="h-4 w-4" />
                            Ajouter un créneau
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="glass border-none shadow-2xl rounded-3xl">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold">{editingId ? "Modifier" : "Nouvelle"} Disponibilité</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6 py-6 font-medium">
                            <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Jour de la semaine
                                <Select
                                    value={form.day_of_week?.toString() || ""}
                                    onValueChange={(v) => setForm({ ...form, day_of_week: parseInt(v) })}
                                >
                                    <SelectTrigger className="h-11 rounded-xl bg-white/50 border-border/50 mt-1">
                                        <SelectValue placeholder="Sélectionner un jour" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        {DAY_OPTIONS.map((day) => (
                                            <SelectItem key={day.value} value={day.value}>{day.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Début
                                    <Input
                                        type="time"
                                        value={form.start_time}
                                        onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                                        className="h-11 rounded-xl bg-white/50 border-border/50 mt-1"
                                    />
                                </div>
                                <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Fin
                                    <Input
                                        type="time"
                                        value={form.end_time}
                                        onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                                        className="h-11 rounded-xl bg-white/50 border-border/50 mt-1"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Durée des séances
                                <Select
                                    value={form.slot_duration?.toString() || "30"}
                                    onValueChange={(v) => setForm({ ...form, slot_duration: parseInt(v) })}
                                >
                                    <SelectTrigger className="h-11 rounded-xl bg-white/50 border-border/50 mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        <SelectItem value="15">15 min</SelectItem>
                                        <SelectItem value="20">20 min</SelectItem>
                                        <SelectItem value="30">30 min</SelectItem>
                                        <SelectItem value="45">45 min</SelectItem>
                                        <SelectItem value="60">60 min</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-white/30 rounded-2xl border border-border/50">
                                <div className="space-y-0.5">
                                    <Label className="font-bold text-sm">Disponibilité Active</Label>
                                    <p className="text-[10px] text-muted-foreground italic">Rendre ce créneau visible à la prise de RDV</p>
                                </div>
                                <Switch
                                    checked={form.is_active}
                                    onCheckedChange={(checked) => setForm({ ...form, is_active: checked })}
                                    className="data-[state=checked]:bg-primary"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleSubmit} disabled={saving} className="w-full h-12 rounded-2xl font-black shadow-xl shadow-primary/20 transition-all hover:translate-y-[-1px]">
                                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                {editingId ? "Sauvegarder les modifications" : "Confirmer le nouveau créneau"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent className="relative z-10">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Synchronisation...</p>
                    </div>
                ) : availabilities.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground border-2 border-dashed border-border/50 rounded-3xl">
                        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-10" />
                        <p className="font-bold italic">Votre agenda est actuellement vide.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent border-border/50">
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Jour</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Amplitude</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Session</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Statut</TableHead>
                                    <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground text-right w-[100px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {availabilities.map((avail) => (
                                    <TableRow key={avail.id} className="group border-border/50 hover:bg-primary/5 transition-colors">
                                        <TableCell className="font-black text-foreground">
                                            {availabilityService.getDayName(avail.day_of_week || 0)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 font-bold text-sm text-foreground">
                                                <div className="p-1 rounded-md bg-primary/10 text-primary">
                                                    <Clock className="h-3 w-3" />
                                                </div>
                                                {avail.start_time} - {avail.end_time}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-muted text-muted-foreground border border-border/50">
                                                {avail.slot_duration} min
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={avail.is_active ? "default" : "secondary"} className={cn(
                                                "h-5 text-[9px] uppercase font-black tracking-widest rounded-lg",
                                                avail.is_active ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "bg-rose-100 text-rose-700 hover:bg-rose-100"
                                            )}>
                                                {avail.is_active ? "Opérationnel" : "Suspendu"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(avail)} className="h-9 w-9 rounded-xl hover:bg-primary/10 hover:text-primary transition-all">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(avail.id)} className="h-9 w-9 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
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
