"use client"

import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { consentService } from "@/services/consent.service"
import { useToast } from "@/components/ui/use-toast"
import { ShieldCheck, Scale, History } from "lucide-react"

interface ConsentModalProps {
    isOpen: boolean
    onClose: () => void
    onConsentGiven: () => void
    patientId?: number
}

export function ConsentModal({ isOpen, onClose, onConsentGiven, patientId }: ConsentModalProps) {
    const [agreed, setAgreed] = useState(false)
    const [loading, setLoading] = useState(false)
    const { toast } = useToast()
    const version = "1.0.0" // Current version of terms

    const handleGiveConsent = async () => {
        if (!agreed) return

        setLoading(true)
        try {
            await consentService.giveConsent({
                consent_given: true,
                version: version,
                patient: patientId
            })
            toast({
                title: "Succès",
                description: "Consentement médical enregistré avec succès",
            })
            onConsentGiven()
            onClose()
        } catch (error) {
            console.error(error)
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors de l'enregistrement du consentement",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-primary/10 rounded-full text-primary">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <DialogTitle className="text-2xl font-bold">Consentement Médical Explicite</DialogTitle>
                    </div>
                    <DialogDescription className="text-base">
                        Veuillez lire et accepter les termes suivants pour continuer à utiliser nos services.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 my-4 p-4 border rounded-lg bg-muted/30">
                    <div className="flex items-start gap-3">
                        <Scale className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                            <h4 className="font-semibold text-sm">Validité Juridique</h4>
                            <p className="text-sm text-muted-foreground">
                                Ce consentement est requis par la loi pour le traitement de vos données de santé et la réalisation d'actes médicaux.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3 pt-2">
                        <p className="text-sm leading-relaxed">
                            En cochant la case ci-dessous, je reconnais avoir été informé(e) et je consens explicitement à :
                        </p>
                        <ul className="list-disc pl-5 text-sm space-y-1 text-muted-foreground">
                            <li>Le traitement de mes données personnelles de santé de manière sécurisée et confidentielle.</li>
                            <li>Le partage de mes informations médicales entre les professionnels de santé participant à ma prise en charge.</li>
                            <li>L'utilisation de mes coordonnées pour les rappels de rendez-vous et communications urgentes.</li>
                            <li>La conservation de mon dossier médical conformément à la réglementation en vigueur.</li>
                        </ul>
                    </div>

                    <div className="flex items-start gap-3 pt-4 border-t">
                        <History className="w-5 h-5 text-muted-foreground mt-0.5" />
                        <div>
                            <h4 className="font-semibold text-sm">Immutabilité & Audit</h4>
                            <p className="text-sm text-muted-foreground">
                                Une fois signé, ce document est horodaté et archivé de manière inaltérable pour garantir son intégrité juridique.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-2 mt-6 p-2 bg-primary/5 rounded border border-primary/20">
                    <Checkbox
                        id="consent"
                        checked={agreed}
                        onCheckedChange={(checked) => setAgreed(checked === true)}
                        className="w-5 h-5"
                    />
                    <label
                        htmlFor="consent"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                        Je consens explicitement aux termes mentionnés ci-dessus (Version {version})
                    </label>
                </div>

                <DialogFooter className="mt-8">
                    <Button variant="ghost" onClick={onClose} disabled={loading}>
                        Plus tard
                    </Button>
                    <Button
                        onClick={handleGiveConsent}
                        disabled={!agreed || loading}
                        className="px-8"
                    >
                        {loading ? "Enregistrement..." : "Confirmer mon Consentement"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
