"use client"

import { useState, useEffect } from "react"
import { appointmentService } from "@/services/appointment.service"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, Sparkles } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

interface SmartSlotSuggestionsProps {
    doctorId: number
    priority?: string
    onSelect: (date: string, startTime: string) => void
}

export function SmartSlotSuggestions({ doctorId, priority = 'normal', onSelect }: SmartSlotSuggestionsProps) {
    const [suggestions, setSuggestions] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (!doctorId) return
            setLoading(true)
            try {
                const response = await appointmentService.getSmartSuggestions(doctorId, priority)
                setSuggestions(response.suggestions)
            } catch (error) {
                console.error("Failed to fetch smart suggestions", error)
            } finally {
                setLoading(false)
            }
        };

        fetchSuggestions()
    }, [doctorId, priority])

    if (loading) {
        return (
            <div className="flex gap-2 py-2 overflow-x-auto">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 w-32 rounded-lg bg-muted animate-pulse shrink-0" />
                ))}
            </div>
        )
    }

    if (suggestions.length === 0) return null

    return (
        <div className="space-y-3 py-2">
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Sparkles className="w-4 h-4" />
                <span>Suggestions intelligentes</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {suggestions.map((slot, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => onSelect(slot.date, slot.start_time)}
                        className="flex flex-col items-center justify-center p-3 rounded-xl border-2 border-primary/10 bg-primary/5 hover:border-primary hover:bg-primary/10 transition-all text-left shrink-0 min-w-[120px] group"
                    >
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1 group-hover:text-primary transition-colors">
                            <Calendar className="w-3 h-3" />
                            <span>{format(new Date(slot.date), "EEE d MMM", { locale: fr })}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold text-primary">
                            <Clock className="w-4 h-4" />
                            <span>{slot.start_time}</span>
                        </div>
                    </button>
                ))}
            </div>
            <p className="text-[10px] text-muted-foreground italic">
                Les créneaux les plus optimaux basés sur l'agenda du médecin.
            </p>
        </div>
    )
}
