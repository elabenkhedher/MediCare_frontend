"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Bell, Calendar, Clock, X, CheckCircle, Loader2 } from "lucide-react"
import { appointmentService, WaitingListEntry, AvailableSlot } from "@/services/appointment.service"
import { useToast } from "@/components/ui/use-toast"
import { SlotPicker } from "./SlotPicker"

interface WaitingListPanelProps {
    doctorId?: number
}

const STATUS_COLORS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    waiting: "secondary",
    notified: "default",
    booked: "default",
    expired: "destructive",
    cancelled: "outline",
}

const STATUS_LABELS: Record<string, string> = {
    waiting: "En attente",
    notified: "Notifié",
    booked: "Réservé",
    expired: "Expiré",
    cancelled: "Annulé",
}

export function WaitingListPanel({ doctorId }: WaitingListPanelProps) {
    const { toast } = useToast()
    const [entries, setEntries] = useState<WaitingListEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState<string>("waiting")

    // Book dialog state
    const [bookDialogOpen, setBookDialogOpen] = useState(false)
    const [selectedEntry, setSelectedEntry] = useState<WaitingListEntry | null>(null)
    const [bookingDate, setBookingDate] = useState("")
    const [selectedSlot, setSelectedSlot] = useState<{ start_time: string; end_time: string } | null>(null)
    const [booking, setBooking] = useState(false)

    const fetchEntries = async () => {
        try {
            setLoading(true)
            const params: { doctor_id?: number; status?: any } = {}
            if (doctorId) params.doctor_id = doctorId
            if (statusFilter && statusFilter !== "all") params.status = statusFilter as any
            const data = await appointmentService.getWaitingList(params)
            setEntries(data)
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de charger la liste d'attente",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchEntries()
    }, [doctorId, statusFilter])

    const handleNotify = async (entryId: number) => {
        try {
            await appointmentService.notifyWaitingListEntry(entryId)
            toast({ title: "Succès", description: "Patient notifié" })
            fetchEntries()
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible de notifier le patient",
                variant: "destructive"
            })
        }
    }

    const handleCancel = async (entryId: number) => {
        if (!confirm("Annuler cette entrée de liste d'attente ?")) return
        try {
            await appointmentService.cancelWaitingListEntry(entryId)
            toast({ title: "Succès", description: "Entrée annulée" })
            fetchEntries()
        } catch (error) {
            toast({
                title: "Erreur",
                description: "Impossible d'annuler",
                variant: "destructive"
            })
        }
    }

    const openBookDialog = (entry: WaitingListEntry) => {
        setSelectedEntry(entry)
        setBookingDate(entry.preferred_date)
        setSelectedSlot(null)
        setBookDialogOpen(true)
    }

    const handleBook = async () => {
        if (!selectedEntry || !selectedSlot || !bookingDate) return

        try {
            setBooking(true)
            await appointmentService.bookFromWaitingList(selectedEntry.id, {
                date: bookingDate,
                start_time: selectedSlot.start_time,
                end_time: selectedSlot.end_time,
            })
            toast({ title: "Succès", description: "Rendez-vous créé depuis la liste d'attente" })
            setBookDialogOpen(false)
            fetchEntries()
        } catch (error: any) {
            toast({
                title: "Erreur",
                description: error.response?.data?.error || "Impossible de créer le rendez-vous",
                variant: "destructive"
            })
        } finally {
            setBooking(false)
        }
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Liste d'Attente
                    <Badge variant="secondary" className="ml-2">{entries.length}</Badge>
                </CardTitle>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filtrer par statut" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Tous</SelectItem>
                        <SelectItem value="waiting">En attente</SelectItem>
                        <SelectItem value="notified">Notifiés</SelectItem>
                        <SelectItem value="booked">Réservés</SelectItem>
                        <SelectItem value="expired">Expirés</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="py-8 text-center">
                        <Loader2 className="h-8 w-8 mx-auto animate-spin" />
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Patient</TableHead>
                                <TableHead>Médecin</TableHead>
                                <TableHead>Date souhaitée</TableHead>
                                <TableHead>Motif</TableHead>
                                <TableHead>Statut</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {entries.length > 0 ? entries.map((entry) => (
                                <TableRow key={entry.id}>
                                    <TableCell className="font-medium">{entry.patient_name}</TableCell>
                                    <TableCell>{entry.doctor_name}</TableCell>
                                    <TableCell>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {new Date(entry.preferred_date).toLocaleDateString("fr-FR")}
                                        </span>
                                        {entry.preferred_time_start && (
                                            <span className="text-xs text-muted-foreground">
                                                {entry.preferred_time_start} - {entry.preferred_time_end}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="max-w-[200px] truncate" title={entry.reason}>
                                        {entry.reason}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={STATUS_COLORS[entry.status]}>
                                            {STATUS_LABELS[entry.status]}
                                        </Badge>
                                        {entry.notified_at && (
                                            <div className="text-xs text-muted-foreground mt-1">
                                                Notifié le {new Date(entry.notified_at).toLocaleDateString("fr-FR")}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            {entry.status === "waiting" && (
                                                <>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleNotify(entry.id)}
                                                        title="Notifier le patient"
                                                    >
                                                        <Bell className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        onClick={() => openBookDialog(entry)}
                                                        title="Réserver un créneau"
                                                    >
                                                        <CheckCircle className="h-4 w-4" />
                                                    </Button>
                                                </>
                                            )}
                                            {entry.status === "notified" && (
                                                <Button
                                                    variant="default"
                                                    size="sm"
                                                    onClick={() => openBookDialog(entry)}
                                                    title="Réserver un créneau"
                                                >
                                                    <CheckCircle className="h-4 w-4" />
                                                </Button>
                                            )}
                                            {(entry.status === "waiting" || entry.status === "notified") && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleCancel(entry.id)}
                                                    title="Annuler"
                                                >
                                                    <X className="h-4 w-4 text-destructive" />
                                                </Button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                        Aucune entrée dans la liste d'attente
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                )}

                {/* Book Dialog */}
                <Dialog open={bookDialogOpen} onOpenChange={setBookDialogOpen}>
                    <DialogContent className="max-w-lg">
                        <DialogHeader>
                            <DialogTitle>Réserver un créneau</DialogTitle>
                        </DialogHeader>
                        {selectedEntry && (
                            <div className="space-y-4">
                                <div className="bg-muted p-3 rounded-lg">
                                    <p className="font-medium">{selectedEntry.patient_name}</p>
                                    <p className="text-sm text-muted-foreground">{selectedEntry.reason}</p>
                                </div>

                                <div>
                                    <Label>Date du rendez-vous</Label>
                                    <Input
                                        type="date"
                                        value={bookingDate}
                                        onChange={(e) => {
                                            setBookingDate(e.target.value)
                                            setSelectedSlot(null)
                                        }}
                                    />
                                </div>

                                {bookingDate && selectedEntry.doctor && (
                                    <SlotPicker
                                        doctorId={selectedEntry.doctor}
                                        date={bookingDate}
                                        selectedSlot={selectedSlot}
                                        onSelectSlot={setSelectedSlot}
                                        disabled={booking}
                                    />
                                )}
                            </div>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setBookDialogOpen(false)}>
                                Annuler
                            </Button>
                            <Button
                                onClick={handleBook}
                                disabled={!selectedSlot || booking}
                            >
                                {booking ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Réservation...
                                    </>
                                ) : (
                                    "Confirmer le rendez-vous"
                                )}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    )
}
