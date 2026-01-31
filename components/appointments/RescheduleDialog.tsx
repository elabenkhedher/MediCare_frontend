"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Calendar, Clock, AlertTriangle, RefreshCw, Loader2 } from "lucide-react"
import { appointmentService, AvailableSlot } from "@/services/appointment.service"
import { SlotPicker } from "./SlotPicker"
import { useToast } from "@/components/ui/use-toast"
import type { Appointment } from "@/types"

interface RescheduleDialogProps {
    appointment: Appointment | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

const MAX_RESCHEDULES = 3

export function RescheduleDialog({ appointment, open, onOpenChange, onSuccess }: RescheduleDialogProps) {
    const { toast } = useToast()
    const [newDate, setNewDate] = useState("")
    const [selectedSlot, setSelectedSlot] = useState<{ start_time: string; end_time: string } | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Reset state when dialog opens
    useEffect(() => {
        if (open && appointment) {
            setNewDate("")
            setSelectedSlot(null)
            setError(null)
        }
    }, [open, appointment])

    if (!appointment) return null

    const rescheduleCount = appointment.reschedule_count || 0
    const canReschedule = rescheduleCount < MAX_RESCHEDULES
    const isEmergency = appointment.appointment_type === "emergency"

    // Check 24h notice
    // Use a more robust date parsing method
    const [year, month, day] = appointment.date.split("-").map(Number)
    const [hour, minute] = appointment.start_time.split(":").map(Number)
    const appointmentDate = new Date(year, month - 1, day, hour, minute)

    const now = new Date()
    const hoursUntil = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60)

    // Check if appointment is in the past
    const isAlreadyPast = hoursUntil < 0

    // Rule 1: Cannot reschedule past appointments (unless strictly allowed by business logic, but user requested blocking them)
    const canReschedulePast = false // Strict rule: past = no reschedule

    // Emergency appointments are exempt from the 24h notice rule
    const has24hNotice = isEmergency || hoursUntil >= 24

    const handleReschedule = async () => {
        if (!selectedSlot || !newDate) {
            setError("Veuillez sélectionner une date et un créneau")
            return
        }

        // Rule 2: Cannot reschedule to a past date/time
        const [ny, nm, nd] = newDate.split("-").map(Number)
        const [nh, nmin] = selectedSlot.start_time.split(":").map(Number)
        const newDateTime = new Date(ny, nm - 1, nd, nh, nmin)

        if (newDateTime <= now) {
            setError("La nouvelle date et l'heure doivent être dans le futur")
            return
        }

        try {
            setLoading(true)
            setError(null)

            await appointmentService.rescheduleAppointment(appointment.id.toString(), {
                date: newDate,
                start_time: selectedSlot.start_time,
                end_time: selectedSlot.end_time,
            })

            toast({
                title: "Succès",
                description: "Le rendez-vous a été reprogrammé",
            })

            onOpenChange(false)
            onSuccess?.()
        } catch (err: any) {
            const errorMsg = err.response?.data?.reschedule ||
                err.response?.data?.error ||
                err.response?.data?.non_field_errors?.[0] ||
                "Erreur lors de la reprogrammation"
            setError(errorMsg)
        } finally {
            setLoading(false)
        }
    }

    // Get minimum date (tomorrow)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const minDate = tomorrow.toISOString().split('T')[0]

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <RefreshCw className="h-5 w-5" />
                        Reprogrammer le rendez-vous
                    </DialogTitle>
                    <DialogDescription>
                        Choisissez une nouvelle date et un nouveau créneau pour ce rendez-vous.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Current appointment info */}
                    <div className="bg-muted p-3 rounded-lg">
                        <p className="text-sm font-medium mb-1">Rendez-vous actuel</p>
                        <div className="flex items-center gap-4 text-sm">
                            <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(appointment.date).toLocaleDateString("fr-FR")}
                            </span>
                            <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {appointment.start_time}
                            </span>
                        </div>
                        {appointment.original_date && (
                            <p className="text-xs text-muted-foreground mt-2">
                                Date originale: {new Date(appointment.original_date).toLocaleDateString("fr-FR")}
                            </p>
                        )}
                    </div>

                    {/* Reschedule count warning */}
                    <div className="flex items-center justify-between">
                        <span className="text-sm">Reprogrammations effectuées</span>
                        <Badge variant={rescheduleCount >= 2 ? "destructive" : "secondary"}>
                            {rescheduleCount} / {MAX_RESCHEDULES}
                        </Badge>
                    </div>

                    {/* Validation warnings */}
                    {isAlreadyPast && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                                Un rendez-vous déjà passé ne peut pas être reprogrammé.
                            </AlertDescription>
                        </Alert>
                    )}

                    {!canReschedule && !isAlreadyPast && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                                Nombre maximum de reprogrammations atteint ({MAX_RESCHEDULES}).
                            </AlertDescription>
                        </Alert>
                    )}

                    {canReschedule && !isAlreadyPast && !has24hNotice && !isEmergency && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                                Les reprogrammations pour les rendez-vous standards doivent être faites au moins 24h à l'avance.
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Date selection */}
                    {canReschedule && !isAlreadyPast && (has24hNotice || isEmergency) && (
                        <>
                            <div>
                                <Label>Nouvelle date</Label>
                                <Input
                                    type="date"
                                    value={newDate}
                                    min={minDate}
                                    onChange={(e) => {
                                        setNewDate(e.target.value)
                                        setSelectedSlot(null)
                                        setError(null)
                                    }}
                                />
                            </div>

                            {/* Slot picker */}
                            {newDate && appointment.doctor && (
                                <SlotPicker
                                    doctorId={typeof appointment.doctor === 'number' ? appointment.doctor : parseInt(appointment.doctor)}
                                    date={newDate}
                                    selectedSlot={selectedSlot}
                                    onSelectSlot={(slot) => {
                                        setSelectedSlot(slot)
                                        setError(null)
                                    }}
                                    disabled={loading}
                                />
                            )}

                            {/* Error message */}
                            {error && (
                                <Alert variant="destructive">
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertDescription>{error}</AlertDescription>
                                </Alert>
                            )}
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Annuler
                    </Button>
                    <Button
                        onClick={handleReschedule}
                        disabled={!canReschedule || isAlreadyPast || !has24hNotice || !selectedSlot || loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Reprogrammation...
                            </>
                        ) : (
                            "Confirmer la reprogrammation"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
