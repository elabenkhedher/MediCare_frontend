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
        <div className="flex flex-col gap-6">
            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 justify-end items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                <Button
                    variant="outline"
                    onClick={() => handlePrint()}
                    className="gap-2"
                >
                    <Printer className="h-4 w-4" />
                    Imprimer
                </Button>

                {isAuthorized && (
                    <Button
                        variant="outline"
                        onClick={() => setShowSignaturePad(true)}
                        className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 shadow-sm"
                        disabled={isSavingSignature}
                    >
                        <PenTool className="h-4 w-4" />
                        {prescription.digital_signature ? "Changer la signature" : "Signer l'ordonnance"}
                    </Button>
                )}

                {isAuthorized && onEdit && (
                    <Button
                        variant="outline"
                        onClick={onEdit}
                        className="gap-2 border-primary text-primary hover:bg-primary/5 shadow-sm"
                    >
                        <Pencil className="h-4 w-4" />
                        Modifier
                    </Button>
                )}

                <Button
                    variant="outline"
                    onClick={() => handleExportPDF(false)}
                    className="gap-2"
                    disabled={isExporting}
                >
                    {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                    Télécharger PDF
                </Button>

                <Button
                    variant={isSavedToCloud ? "secondary" : "default"}
                    onClick={() => handleExportPDF(true)}
                    className="gap-2"
                    disabled={isExporting || isSavedToCloud}
                >
                    {isExporting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isSavedToCloud ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                        <CloudUpload className="h-4 w-4" />
                    )}
                    {isSavedToCloud ? "Sauvegardé" : "Sauvegarder dans le Cloud"}
                </Button>
            </div>

            {showSignaturePad && (
                <DigitalSignaturePad
                    onSave={handleSaveSignature}
                    onClose={() => setShowSignaturePad(false)}
                    doctorName={`Dr. ${doctor?.first_name} ${doctor?.last_name}`}
                />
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

            {/* Preview Section */}
            <div className="border rounded-xl shadow-sm bg-slate-100 p-8 flex justify-center overflow-auto max-h-[600px]">
                <div className="scale-75 origin-top shadow-2xl">
                    <PrescriptionTemplate
                        prescription={prescription}
                        doctor={doctor}
                        patientName={patientName}
                        cabinet={cabinet}
                        digitalSignature={prescription.digital_signature}
                    />
                </div>
            </div>
        </div>
    )
}
