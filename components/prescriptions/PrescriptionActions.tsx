import React, { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Printer, FileDown, CloudUpload, CheckCircle2, Loader2, Pencil } from "lucide-react"
import { useReactToPrint } from "react-to-print"
import { toPng } from "html-to-image"
import jsPDF from "jspdf"
import { PrescriptionTemplate } from "./PrescriptionTemplate"
import { DigitalSignaturePad } from "./DigitalSignaturePad"
import { Prescription, User } from "@/types"
import { prescriptionService } from "@/services/prescription.service"
import { useToast } from "@/components/ui/use-toast"
import { useCabinetSettings } from "@/hooks/useCabinetSettings"
import { PenTool } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface PrescriptionActionsProps {
    prescription: Prescription
    doctor: User | null
    patientName: string
    onEdit?: () => void
    onUpdate?: (prescription: Prescription) => void
}

export function PrescriptionActions({ prescription, doctor, patientName, onEdit, onUpdate }: PrescriptionActionsProps) {
    const componentRef = useRef<HTMLDivElement>(null)
    const [isExporting, setIsExporting] = useState(false)
    const [isSavingSignature, setIsSavingSignature] = useState(false)
    const [isSignatureDialogOpen, setIsSignatureDialogOpen] = useState(false)
    const [isSavedToCloud, setIsSavedToCloud] = useState(!!prescription.pdf_file)
    const { toast } = useToast()
    const { cabinet } = useCabinetSettings()

    // Debug log to verify role if needed (removable)
    // console.log("Current user role:", doctor?.role);

    const isAuthorized = doctor?.role?.toLowerCase() === 'doctor' ||
        doctor?.role === 'doctor';

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
    })

    const handleSaveSignature = async (signatureData: string) => {
        try {
            setIsSavingSignature(true)
            const updated = await prescriptionService.updatePrescription(prescription.id, {
                digital_signature: signatureData
            })
            onUpdate?.(updated)
            toast({
                title: "Succès",
                description: "Signature enregistrée avec succès !",
            })
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Échec de l'enregistrement de la signature.",
            })
        } finally {
            setIsSavingSignature(false)
            setIsSignatureDialogOpen(false)
        }
    }
    const handleExportPDF = async (saveToCloud = false) => {
        if (!componentRef.current) return

        setIsExporting(true)

        try {
            const imgData = await toPng(componentRef.current, {
                quality: 1,
                pixelRatio: 2,
                backgroundColor: "#ffffff",
            })

            const pdf = new jsPDF("p", "mm", "a4")

            const pdfWidth = pdf.internal.pageSize.getWidth()
            const pdfHeight = pdf.internal.pageSize.getHeight()

            const imgProps = pdf.getImageProperties(imgData)
            const imgHeight = (imgProps.height * pdfWidth) / imgProps.width

            let heightLeft = imgHeight
            let position = 0

            // Page 1
            pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight)
            heightLeft -= pdfHeight

            // Pages suivantes
            while (heightLeft > 0) {
                position -= pdfHeight
                pdf.addPage()
                pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight)
                heightLeft -= pdfHeight
            }

            if (saveToCloud) {
                const pdfBlob = pdf.output("blob")
                await prescriptionService.uploadPDF(prescription.id, pdfBlob)

                setIsSavedToCloud(true)
                toast({
                    title: "Succès",
                    description: "Ordonnance sauvegardée dans le cloud !",
                })
            } else {
                pdf.save(`ordonnance_${patientName.replace(/\s+/g, '_')}.pdf`)
                toast({
                    title: "Succès",
                    description: "Téléchargement lancé !",
                })
            }

        } catch (error: any) {
            console.error("Export failed", error)
            toast({
                variant: "destructive",
                title: "Erreur d'exportation",
                description:
                    error?.message ||
                    "Échec de l'exportation PDF. Veuillez réessayer.",
            })
        } finally {
            setIsExporting(false)
        }
    }
    if (!cabinet) {
        return (
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-10">
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 justify-end items-center bg-white/30 backdrop-blur-xl p-6 rounded-[2rem] border border-white/50 shadow-xl shadow-black/5 animate-in">
                <Button
                    variant="outline"
                    onClick={() => handlePrint()}
                    className="h-12 px-6 rounded-2xl border-border/50 bg-white/50 font-bold gap-3 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5"
                >
                    <Printer className="h-5 w-5" />
                    Imprimer
                </Button>

                {isAuthorized && (
                    <Button
                        variant="outline"
                        onClick={() => setIsSignatureDialogOpen(true)}
                        className="h-12 px-6 rounded-2xl border-blue-100 text-blue-700 bg-blue-50/50 font-bold gap-3 transition-all hover:bg-blue-50 active:scale-95 shadow-lg shadow-blue-100/50"
                        disabled={isSavingSignature}
                    >
                        <PenTool className="h-5 w-5" />
                        {prescription.digital_signature ? "Changer la signature" : "Signer l'ordonnance"}
                    </Button>
                )}

                {isAuthorized && onEdit && (
                    <Button
                        variant="outline"
                        onClick={onEdit}
                        className="h-12 px-6 rounded-2xl border-primary/20 text-primary bg-primary/5 font-bold gap-3 transition-all hover:bg-primary hover:text-white active:scale-95 shadow-lg shadow-primary/5"
                    >
                        <Pencil className="h-5 w-5" />
                        Modifier
                    </Button>
                )}

                <Button
                    variant="outline"
                    onClick={() => handleExportPDF(false)}
                    className="h-12 px-6 rounded-2xl border-border/50 bg-white/50 font-bold gap-3 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5"
                    disabled={isExporting}
                >
                    {isExporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileDown className="h-5 w-5" />}
                    Exporter PDF
                </Button>

                <Button
                    variant={isSavedToCloud ? "secondary" : "default"}
                    onClick={() => handleExportPDF(true)}
                    className="h-12 px-6 rounded-2xl font-black gap-3 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
                    disabled={isExporting || isSavedToCloud}
                >
                    {isExporting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : isSavedToCloud ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                        <CloudUpload className="h-5 w-5" />
                    )}
                    {isSavedToCloud ? "Archivé Cloud" : "Sauvegarder"}
                </Button>
            </div>

            <Dialog open={isSignatureDialogOpen} onOpenChange={setIsSignatureDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Signature numérique</DialogTitle>
                    </DialogHeader>
                    <DigitalSignaturePad
                        onSave={handleSaveSignature}
                        onClose={() => setIsSignatureDialogOpen(false)}
                        doctorName={prescription.doctor_name || "Dr. Médecin"}
                    />
                </DialogContent>
            </Dialog>

            {/* The Template (Isolated for capture) */}
            <div style={{ position: 'absolute', left: '-9999px', top: '0', pointerEvents: 'none' }}>
                <PrescriptionTemplate
                    ref={componentRef}
                    prescription={prescription}
                    doctor={doctor}
                    patientName={patientName}
                    cabinet={cabinet}
                    digitalSignature={prescription.digital_signature}
                />
            </div>

            {/* Preview Section */}
            <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 rounded-[3rem] -m-4 blur-2xl opacity-50 transition-opacity group-hover:opacity-100" />
                <div className="relative border border-white p-12 rounded-[2.5rem] shadow-2xl bg-white/40 backdrop-blur-md flex justify-center overflow-auto max-h-[700px] scrollbar-hide">
                    <div className="scale-90 origin-top shadow-[0_32px_64px_-12px_rgba(0,0,0,0.15)] transition-transform group-hover:scale-95 duration-500">
                        <PrescriptionTemplate
                            prescription={prescription}
                            doctor={doctor}
                            patientName={patientName}
                            cabinet={cabinet}
                            digitalSignature={prescription.digital_signature}
                        />
                    </div>
                </div>
                <div className="mt-4 text-center">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 italic">Aperçu numérique sécurisé</p>
                </div>
            </div>
        </div>
    )
}
