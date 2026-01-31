"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Clock, AlertTriangle } from "lucide-react"
import { appointmentService } from "@/services/appointment.service"
import { useToast } from "@/components/ui/use-toast"

interface DelayDialogProps {
    onSuccess?: () => void
}

export function DelayDialog({ onSuccess }: DelayDialogProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const { toast } = useToast()

    const handleReportDelay = async (minutes: number) => {
        try {
            setLoading(true)
            const result = await appointmentService.reportDelay(minutes)
            const shifted = result.updated_count || 0
            const notified = result.notified_count || 0

            if (shifted === 0) {
                toast({
                    variant: "default",
                    title: "Information",
                    description: `Aucun rendez-vous à décaler pour le reste de la journée.`,
                })
            } else {
                toast({
                    title: "Retard signalé",
                    description: `${shifted} rendez-vous décalés. ${notified} patients notifiés via FCM.`,
                })
            }
            setOpen(false)
            onSuccess?.()
        } catch (error) {
            console.error("Failed to report delay", error)
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Impossible de signaler le retard. Veuillez réessayer.",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2 text-amber-600 border-amber-600 hover:bg-amber-50">
                    <Clock className="h-4 w-4" />
                    Signaler un retard
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="h-5 w-5" />
                        Signaler un retard
                    </DialogTitle>
                    <DialogDescription>
                        Cela décalera tous vos rendez-vous restants pour aujourd'hui et enverra une notification aux patients concernés.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 py-4">
                    <Button
                        variant="outline"
                        onClick={() => handleReportDelay(15)}
                        disabled={loading}
                        className="h-20 flex flex-col gap-1"
                    >
                        <span className="text-xl font-bold">15</span>
                        <span className="text-xs text-muted-foreground">minutes</span>
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => handleReportDelay(30)}
                        disabled={loading}
                        className="h-20 flex flex-col gap-1"
                    >
                        <span className="text-xl font-bold">30</span>
                        <span className="text-xs text-muted-foreground">minutes</span>
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => handleReportDelay(45)}
                        disabled={loading}
                        className="h-20 flex flex-col gap-1"
                    >
                        <span className="text-xl font-bold">45</span>
                        <span className="text-xs text-muted-foreground">minutes</span>
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => handleReportDelay(60)}
                        disabled={loading}
                        className="h-20 flex flex-col gap-1"
                    >
                        <span className="text-xl font-bold">60</span>
                        <span className="text-xs text-muted-foreground">minutes</span>
                    </Button>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setOpen(false)} disabled={loading}>
                        Annuler
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
