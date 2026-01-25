"use client"

import { useState, useEffect } from "react"
import { consentService } from "@/services/consent.service"
import { MedicalConsent } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, ShieldAlert, Clock, Info } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

interface ConsentStatusProps {
    patientId: number | string
    currentConsentGiven: boolean
}

export function ConsentStatus({ patientId, currentConsentGiven }: ConsentStatusProps) {
    const [consents, setConsents] = useState<MedicalConsent[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchConsents = async () => {
            try {
                const data = await consentService.getPatientConsents(patientId)
                setConsents(data)
            } catch (error) {
                console.error("Failed to fetch consents", error)
            } finally {
                setLoading(false)
            }
        }

        if (patientId) {
            fetchConsents()
        }
    }, [patientId, currentConsentGiven])

    if (loading) return <div className="animate-pulse h-24 bg-muted rounded-lg" />

    const latestConsent = consents[0]

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium">État du Consentement</CardTitle>
                    {currentConsentGiven ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
                            <ShieldCheck className="w-3 h-3 mr-1" /> Actif
                        </Badge>
                    ) : (
                        <Badge variant="destructive">
                            <ShieldAlert className="w-3 h-3 mr-1" /> Non fourni
                        </Badge>
                    )}
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        {currentConsentGiven ? "Consentement Explicite" : "Action Requise"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                        {latestConsent
                            ? `Dernière version acceptée : v${latestConsent.version} le ${format(new Date(latestConsent.consent_date), "PPp", { locale: fr })}`
                            : "Aucun consentement enregistré dans le système"
                        }
                    </p>

                    {latestConsent && (
                        <div className="mt-4 pt-4 border-t space-y-2">
                            <div className="flex items-center text-xs text-muted-foreground">
                                <Info className="w-3 h-3 mr-2" />
                                <span>IP : {latestConsent.ip_address || "N/A"}</span>
                            </div>
                            <div className="flex items-center text-xs text-muted-foreground">
                                <Clock className="w-3 h-3 mr-2" />
                                <span>Audit : {latestConsent.id} (Inaltérable)</span>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {consents.length > 1 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Historique des Consentements</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {consents.map((consent) => (
                                <div key={consent.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0 last:pb-0">
                                    <div className="flex flex-col">
                                        <span className="font-medium">Version {consent.version}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {format(new Date(consent.consent_date), "PPp", { locale: fr })}
                                        </span>
                                    </div>
                                    <Badge variant="outline" className="text-[10px]">
                                        ID: {consent.id}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
