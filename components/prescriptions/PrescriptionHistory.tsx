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
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
            </div>
        )
    }

    if (prescriptions.length === 0) {
        return (
            <div className="text-center py-12 bg-muted/20 border border-dashed rounded-xl">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-20" />
                <p className="text-muted-foreground">Aucune ordonnance trouvée pour ce patient</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {prescriptions.map((p) => (
                    <Card key={p.id} className="hover:shadow-md transition-shadow group border-primary/10">
                        <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-3">
                                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold">Ordonnance</p>
                                    <p className="font-mono text-xs text-primary font-bold">#{p.id}</p>
                                </div>
                            </div>

                            <div className="space-y-1 mb-4">
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {new Date(p.created_at).toLocaleDateString("fr-FR", { day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                                <p className="font-medium text-sm line-clamp-1">
                                    Dr. {p.doctor_name || "Médecin"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {p.items?.length || 0} médicament(s)
                                </p>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full gap-2 border-primary/20 hover:border-primary hover:bg-primary/5 group-hover:bg-primary group-hover:text-white transition-all"
                                onClick={() => setSelectedViewPrescription(p)}
                            >
                                <Printer className="h-3.5 w-3.5" />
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
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {isEditingPrescription ? `Modifier l'ordonnance #${selectedViewPrescription?.id}` : `Ordonnance #${selectedViewPrescription?.id}`}
                        </DialogTitle>
                    </DialogHeader>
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
                </DialogContent>
            </Dialog>
        </div>
    )
}
