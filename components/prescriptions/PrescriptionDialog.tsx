"use client"

import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { PrescriptionForm } from "./PrescriptionForm"
import { PrescriptionActions } from "./PrescriptionActions"
import { Prescription, User } from "@/types"
import { CheckCircle2, FileText, ArrowLeft, Sparkles } from "lucide-react"
import { useCurrentUser } from "@/hooks/useCurrentUser"

interface PrescriptionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    doctorId: string
    patientId?: string
    consultationId?: string
    initialData?: Prescription
    onSuccess?: () => void
}

export function PrescriptionDialog({
    open,
    onOpenChange,
    doctorId,
    patientId,
    consultationId,
    initialData,
    onSuccess
}: PrescriptionDialogProps) {
    const [step, setStep] = useState<'form' | 'success'>('form')
    const [createdPrescription, setCreatedPrescription] = useState<Prescription | null>(initialData || null)
    const { user } = useCurrentUser()

    const handleFormSuccess = (prescription: Prescription) => {
        setCreatedPrescription(prescription)
        setStep('success')
        onSuccess?.()
    }

    const handleClose = () => {
        setStep('form')
        setCreatedPrescription(null)
        onOpenChange(false)
    }

    const handleBackToForm = () => {
        setStep('form')
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto glass border-none shadow-2xl rounded-[2.5rem] p-0">
                {step === 'form' ? (
                    <>
                        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-8 pb-4 rounded-t-[2.5rem]">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-4 text-2xl font-black">
                                    <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                    {initialData ? "Modifier l'Ordonnance" : "Nouvelle Ordonnance"}
                                </DialogTitle>
                                <DialogDescription className="text-muted-foreground font-medium italic ml-16">
                                    {initialData ? "Modifiez les détails de l'ordonnance existante." : "Sélectionnez un patient et les médicaments prescrits."}
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <div className="p-8 pt-4">
                            <PrescriptionForm
                                doctorId={doctorId}
                                patientId={patientId}
                                consultationId={consultationId}
                                initialData={initialData}
                                onSuccess={handleFormSuccess}
                            />
                        </div>
                    </>
                ) : (
                    <>
                        <div className="bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent p-8 pb-6 rounded-t-[2.5rem]">
                            <DialogHeader>
                                <DialogTitle className="flex items-center gap-4 text-2xl font-black text-emerald-700">
                                    <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-600 animate-in zoom-in">
                                        <CheckCircle2 className="h-7 w-7" />
                                    </div>
                                    Ordonnance Générée !
                                    <Sparkles className="h-5 w-5 text-amber-500 animate-pulse" />
                                </DialogTitle>
                                <DialogDescription className="text-emerald-700/70 font-medium italic ml-16">
                                    L'ordonnance a été créée avec succès. Vous pouvez maintenant l'imprimer ou l'exporter.
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <div className="p-8 pt-4 space-y-6">
                            <div className="flex items-center justify-between bg-muted/30 p-4 rounded-2xl border border-border/30">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-sm">
                                        #{createdPrescription?.id}
                                    </div>
                                    <div>
                                        <p className="font-bold text-foreground">{createdPrescription?.patient_name || "Patient"}</p>
                                        <p className="text-xs text-muted-foreground">{createdPrescription?.items?.length || 0} médicament(s) prescrit(s)</p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleBackToForm}
                                    className="h-10 rounded-xl gap-2 font-bold text-muted-foreground hover:text-foreground"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Modifier
                                </Button>
                            </div>

                            {createdPrescription && (
                                <PrescriptionActions
                                    prescription={createdPrescription}
                                    doctor={user as User}
                                    patientName={createdPrescription.patient_name || "Patient"}
                                    onEdit={handleBackToForm}
                                    onUpdate={(updated) => setCreatedPrescription(updated)}
                                />
                            )}

                            <div className="pt-4 border-t border-border/20">
                                <Button
                                    onClick={handleClose}
                                    variant="outline"
                                    className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs border-border/50 hover:bg-muted/50"
                                >
                                    Fermer et Retourner à la Liste
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    )
}
