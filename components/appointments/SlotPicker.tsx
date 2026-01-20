"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, AlertCircle, Loader2 } from "lucide-react"
import { appointmentService, AvailableSlot } from "@/services/appointment.service"
import { cn } from "@/lib/utils"

interface SlotPickerProps {
    doctorId: number
    date: string
    selectedSlot?: { start_time: string; end_time: string } | null
    onSelectSlot: (slot: { start_time: string; end_time: string }) => void
    disabled?: boolean
}

export function SlotPicker({ doctorId, date, selectedSlot, onSelectSlot, disabled }: SlotPickerProps) {
    const [slots, setSlots] = useState<AvailableSlot[]>([])
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchSlots = async () => {
            if (!doctorId || !date) {
                setSlots([])
                return
            }

            try {
                setLoading(true)
                setError(null)
                setMessage(null)
                const result = await appointmentService.getAvailableSlots(doctorId, date)
                setSlots(result.slots || [])
                setMessage(result.message || null)
            } catch (err: any) {
                setError(err.response?.data?.error || "Erreur lors du chargement des créneaux")
                setSlots([])
            } finally {
                setLoading(false)
            }
        }

        fetchSlots()
    }, [doctorId, date])

    if (!doctorId || !date) {
        return (
            <Card className="border-dashed">
                <CardContent className="py-8 text-center text-muted-foreground">
                    <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    Sélectionnez un médecin et une date pour voir les créneaux disponibles
                </CardContent>
            </Card>
        )
    }

    if (loading) {
        return (
            <Card>
                <CardContent className="py-8 text-center">
                    <Loader2 className="h-8 w-8 mx-auto mb-2 animate-spin" />
                    Chargement des créneaux...
                </CardContent>
            </Card>
        )
    }

    if (error) {
        return (
            <Card className="border-destructive">
                <CardContent className="py-8 text-center text-destructive">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                    {error}
                </CardContent>
            </Card>
        )
    }

    if (message || slots.length === 0) {
        return (
            <Card className="border-warning">
                <CardContent className="py-8 text-center text-muted-foreground">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                    {message || "Aucun créneau disponible pour cette date"}
                </CardContent>
            </Card>
        )
    }

    // Group slots by hour for better display
    const groupedSlots: { [hour: string]: AvailableSlot[] } = {}
    slots.forEach(slot => {
        const hour = slot.start_time.split(':')[0]
        if (!groupedSlots[hour]) groupedSlots[hour] = []
        groupedSlots[hour].push(slot)
    })

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Créneaux disponibles
                    <Badge variant="secondary" className="ml-auto">
                        {slots.length} créneaux
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {Object.entries(groupedSlots).map(([hour, hourSlots]) => (
                        <div key={hour}>
                            <div className="text-xs text-muted-foreground mb-2">{hour}h</div>
                            <div className="flex flex-wrap gap-2">
                                {hourSlots.map((slot, index) => {
                                    const isSelected = selectedSlot?.start_time === slot.start_time &&
                                        selectedSlot?.end_time === slot.end_time
                                    return (
                                        <Button
                                            key={index}
                                            variant={isSelected ? "default" : "outline"}
                                            size="sm"
                                            disabled={disabled}
                                            onClick={() => onSelectSlot({
                                                start_time: slot.start_time,
                                                end_time: slot.end_time
                                            })}
                                            className={cn(
                                                "min-w-[100px]",
                                                isSelected && "ring-2 ring-primary ring-offset-2"
                                            )}
                                        >
                                            {slot.start_time} - {slot.end_time}
                                        </Button>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
