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
    const [showSignaturePad, setShowSignaturePad] = useState(false)
    const [isSavedToCloud, setIsSavedToCloud] = useState(!!prescription.pdf_file)
    const { toast } = useToast()
    const { cabinet } = useCabinetSettings()

    // Debug log to verify role if needed (removable)
    // console.log("Current user role:", doctor?.role);

    const isAuthorized = doctor?.role?.toLowerCase() === 'doctor' ||
        doctor?.role?.toLowerCase() === 'admin' ||
        doctor?.role === 'doctor' ||
        doctor?.role === 'admin';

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
            setShowSignaturePad(false)
        }
    }

    const handleExportPDF = async (saveToCloud = false) => {
        if (!componentRef.current) return

        try {
            setIsExporting(true)

            // Use html-to-image instead of html2canvas for better modern CSS support
            const imgData = await toPng(componentRef.current, {
                quality: 1.0,
                pixelRatio: 2,
                backgroundColor: "#ffffff",
                cacheBust: true,
            })

            const pdf = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4",
            })

            const pdfWidth = pdf.internal.pageSize.getWidth()
            const canvasAspectRatio = componentRef.current.offsetHeight / componentRef.current.offsetWidth
            const pdfHeight = pdfWidth * canvasAspectRatio

            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight)

            if (saveToCloud) {
                const pdfBlob = pdf.output("blob")
                await prescriptionService.uploadPDF(prescription.id, pdfBlob)
                setIsSavedToCloud(true)
                toast({
                    title: "Succès",
                    description: "Ordonnance sauvegardée dans le cloud !",
                })
            } else {
                pdf.save(`ordonnance_${prescription.id}.pdf`)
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
                description: error.message || "Échec de l'exportation PDF. Veuillez réessayer.",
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
            {/* Action Buttons - Icon Only */}
            <div className="flex flex-wrap gap-3 justify-center items-center bg-white/30 backdrop-blur-xl p-4 rounded-2xl border border-white/50 shadow-xl shadow-black/5 animate-in">
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handlePrint()}
                    className="h-11 w-11 rounded-xl border-border/50 bg-white/50 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5"
                    title="Imprimer"
                >
                    <Printer className="h-5 w-5" />
                </Button>

                {isAuthorized && (
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setShowSignaturePad(true)}
                        className="h-11 w-11 rounded-xl border-blue-100 text-blue-700 bg-blue-50/50 transition-all hover:bg-blue-50 active:scale-95 shadow-lg shadow-blue-100/50"
                        disabled={isSavingSignature}
                        title={prescription.digital_signature ? "Changer la signature" : "Signer"}
                    >
                        <PenTool className="h-5 w-5" />
                    </Button>
                )}

                {isAuthorized && onEdit && (
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={onEdit}
                        className="h-11 w-11 rounded-xl border-primary/20 text-primary bg-primary/5 transition-all hover:bg-primary hover:text-white active:scale-95 shadow-lg shadow-primary/5"
                        title="Modifier"
                    >
                        <Pencil className="h-5 w-5" />
                    </Button>
                )}

                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleExportPDF(false)}
                    className="h-11 w-11 rounded-xl border-border/50 bg-white/50 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5"
                    disabled={isExporting}
                    title="Exporter PDF"
                >
                    {isExporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileDown className="h-5 w-5" />}
                </Button>

                <Button
                    variant={isSavedToCloud ? "secondary" : "default"}
                    size="icon"
                    onClick={() => handleExportPDF(true)}
                    className="h-11 w-11 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/20"
                    disabled={isExporting || isSavedToCloud}
                    title={isSavedToCloud ? "Archivé" : "Sauvegarder Cloud"}
                >
                    {isExporting ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                    ) : isSavedToCloud ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : (
                        <CloudUpload className="h-5 w-5" />
                    )}
                </Button>
            </div>

            {showSignaturePad && (
                <div className="animate-in slide-in-from-top-4">
                    <DigitalSignaturePad
                        onSave={handleSaveSignature}
                        onClose={() => setShowSignaturePad(false)}
                        doctorName={`Dr. ${doctor?.first_name} ${doctor?.last_name}`}
                    />
                </div>
            )}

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

            {/* Preview Section - Compact for Modal */}
            <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 rounded-[2rem] -m-2 blur-xl opacity-50 transition-opacity group-hover:opacity-100" />
                <div className="relative border border-white/80 p-6 rounded-[2rem] shadow-xl bg-white/60 backdrop-blur-md flex justify-center overflow-auto max-h-[400px] scrollbar-hide">
                    <div className="scale-75 origin-top shadow-[0_24px_48px_-12px_rgba(0,0,0,0.1)] transition-transform group-hover:scale-80 duration-500">
                        <PrescriptionTemplate
                            prescription={prescription}
                            doctor={doctor}
                            patientName={patientName}
                            cabinet={cabinet}
                            digitalSignature={prescription.digital_signature}
                        />
                    </div>
                </div>
                <div className="mt-3 text-center">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 italic">Aperçu de l'ordonnance</p>
                </div>
            </div>
        </div>
    )
}
