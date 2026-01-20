"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { ConsultationForm } from "./ConsultationForm"

interface ConsultationDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    doctorId: string
    patientId?: string
    appointmentId?: string
    onSuccess?: () => void
}

export function ConsultationDialog({
    open,
    onOpenChange,
    doctorId,
    patientId,
    appointmentId,
    onSuccess
}: ConsultationDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Nouvelle Consultation</DialogTitle>
                    <DialogDescription>
                        Remplissez les détails de la consultation ci-dessous.
                    </DialogDescription>
                </DialogHeader>
                <ConsultationForm
                    doctorId={doctorId}
                    patientId={patientId}
                    appointmentId={appointmentId}
                    onSuccess={() => {
                        onSuccess?.()
                        onOpenChange(false)
                    }}
                />
            </DialogContent>
        </Dialog>
    )
}
