"use client"

import React, { useEffect, useState } from "react"
import { prescriptionService } from "@/services/prescription.service"
import { Prescription, User } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Printer, Pencil, Loader2, Calendar } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PrescriptionActions } from "./PrescriptionActions"
import { PrescriptionForm } from "./PrescriptionForm"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { cn } from "@/lib/utils"
import { Pill } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface PrescriptionHistoryProps {
    patientId: string
}

export function PrescriptionHistory({ patientId }: PrescriptionHistoryProps) {
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedViewPrescription, setSelectedViewPrescription] = useState<Prescription | null>(null)
    const [isEditingPrescription, setIsEditingPrescription] = useState(false)
    const { user } = useCurrentUser()

    useEffect(() => {
        loadPrescriptions()
    }, [patientId])

    const loadPrescriptions = async () => {
        try {
            setLoading(true)
            const all = await prescriptionService.getPrescriptions()
            // Filter by patientId if available
            const filtered = all.filter(p => p.patient.toString() === patientId.toString())
            setPrescriptions(filtered)
        } catch (error) {
            console.error("Failed to load prescriptions", error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="glass border-none shadow-xl rounded-[2rem] p-6 space-y-6">
                        <div className="flex justify-between items-start">
                            <Skeleton className="h-12 w-12 rounded-2xl" />
                            <div className="text-right space-y-2">
                                <Skeleton className="h-2 w-12 ml-auto" />
                                <Skeleton className="h-4 w-16 ml-auto rounded-lg" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Skeleton className="h-3 w-32" />
                            <div className="space-y-2">
                                <Skeleton className="h-2 w-16" />
                                <Skeleton className="h-4 w-40" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-2 w-20" />
                                <div className="flex gap-2">
                                    <Skeleton className="h-4 w-20" />
                                    <Skeleton className="h-4 w-20" />
                                </div>
                            </div>
                        </div>
                        <Skeleton className="h-11 w-full rounded-xl" />
                    </Card>
                ))}
            </div>
        )
    }

    if (prescriptions.length === 0) {
        return (
            <div className="py-20 text-center text-muted-foreground italic border-2 border-dashed border-border/20 rounded-[2.5rem] bg-muted/5 animate-in">
                <FileText className="h-16 w-16 mx-auto mb-4 opacity-5" />
                <p className="font-bold">Aucune ordonnance émise pour ce patient.</p>
                <p className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">L'historique des prescriptions apparaîtra ici.</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in">
                {prescriptions.map((p) => (
                    <Card key={p.id} className="glass group border-none shadow-xl rounded-[2rem] overflow-hidden transition-all hover:shadow-2xl hover:bg-white/80 hover:-translate-y-1">
                        <CardContent className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                                    <FileText className="h-6 w-6" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mb-0.5">Patient</p>
                                    <p className="font-black text-xs text-primary bg-primary/5 px-2 py-0.5 rounded-lg border border-primary/10 tracking-widest leading-none truncate max-w-[120px]">{p.patient_name || "Patient"}</p>
                                </div>
                            </div>

                            <div className="space-y-3 mb-8">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-3.5 w-3.5 text-primary/50" />
                                    <p className="text-xs font-black text-foreground uppercase tracking-tighter">
                                        {new Date(p.created_at).toLocaleDateString("fr-FR", { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest leading-tight">Spécialiste</p>
                                    <p className="font-bold text-sm text-foreground italic">Dr. {p.doctor_name || "Médecin"}</p>
                                </div>
                                <div className="pt-2">
                                    <p className="text-[10px] font-black text-muted-foreground/60 uppercase tracking-widest mb-2 italic">Traitement ({p.items?.length || 0} art.)</p>
                                    <div className="flex flex-wrap gap-1">
                                        {p.items?.slice(0, 2).map((m, i) => (
                                            <span key={i} className="text-[9px] font-bold bg-white/50 border border-primary/5 px-2 py-0.5 rounded-md text-foreground/70">
                                                {m.name || m.medication_name}
                                            </span>
                                        ))}
                                        {p.items && p.items.length > 2 && (
                                            <span className="text-[9px] font-bold text-primary/60 ml-1">+{p.items.length - 2} de plus</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <Button
                                variant="outline"
                                className="w-full h-11 rounded-xl gap-3 border-border/50 bg-white/50 font-black uppercase tracking-widest text-[9px] transition-all hover:bg-primary hover:text-white hover:border-primary active:scale-95 shadow-lg shadow-black/5"
                                onClick={() => {
                                    const prescriptionId = p.id;
                                    window.location.href = `/prescriptions/${prescriptionId}`;
                                }}
                            >
                                <Printer className="h-4 w-4" />
                                Voir / Imprimer
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Dialog open={!!selectedViewPrescription} onOpenChange={(open) => {
                if (!open) {
                    setSelectedViewPrescription(null)
                    setIsEditingPrescription(false)
                }
            }}>
                <DialogContent className="glass border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden max-w-4xl max-h-[90vh]">
                    <div className="bg-gradient-to-br from-primary/10 to-transparent p-8 pb-4">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black">
                                {isEditingPrescription ? `Édition Prescription - ${selectedViewPrescription?.patient_name}` : `Consultation Ordonnance - ${selectedViewPrescription?.patient_name}`}
                            </DialogTitle>
                        </DialogHeader>
                    </div>

                    <div className="p-8 pt-4 overflow-y-auto max-h-[calc(90vh-120px)]">
                        {selectedViewPrescription && (
                            isEditingPrescription ? (
                                <PrescriptionForm
                                    doctorId={user?.id || ""}
                                    initialData={selectedViewPrescription}
                                    onSuccess={(updated) => {
                                        setIsEditingPrescription(false)
                                        setSelectedViewPrescription(updated)
                                        loadPrescriptions()
                                    }}
                                />
                            ) : (
                                <PrescriptionActions
                                    prescription={selectedViewPrescription}
                                    doctor={user}
                                    patientName={selectedViewPrescription.patient_name || "Patient"}
                                    onEdit={() => setIsEditingPrescription(true)}
                                    onUpdate={(updated) => {
                                        setSelectedViewPrescription(updated)
                                        loadPrescriptions()
                                    }}
                                />
                            )
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
