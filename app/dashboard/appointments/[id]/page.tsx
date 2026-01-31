"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Calendar, Clock, User, Stethoscope, FileText } from "lucide-react"
import { appointmentService } from "@/services/appointment.service"
import type { Appointment } from "@/types"

export default function AppointmentDetailPage() {
    const params = useParams()
    const router = useRouter()
    const [appointment, setAppointment] = useState<Appointment | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchAppointment = async () => {
            try {
                setLoading(true)
                const data = await appointmentService.getAppointment(params.id as string)
                setAppointment(data)
            } catch {
                setError("Erreur lors du chargement des détails du rendez-vous")
            } finally {
                setLoading(false)
            }
        }

        if (params.id) {
            fetchAppointment()
        }
    }, [params.id])

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'confirmed':
            case 'completed':
                return 'default'
            case 'cancelled':
            case 'missed':
                return 'destructive'
            case 'pending':
            default:
                return 'secondary'
        }
    }

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'confirmed':
                return 'Confirmé'
            case 'completed':
                return 'Terminé'
            case 'cancelled':
                return 'Annulé'
            case 'missed':
                return 'Non honoré'
            case 'pending':
                return 'En attente'
            default:
                return status
        }
    }

    if (loading) return <div className="flex items-center justify-center h-64">Chargement...</div>
    if (error) return <div className="text-destructive text-center h-64 flex items-center justify-center">{error}</div>
    if (!appointment) return <div className="text-center h-64 flex items-center justify-center">Rendez-vous non trouvé</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold">Détails du rendez-vous</h1>
                    <p className="text-muted-foreground mt-1">Informations complètes sur le rendez-vous</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Informations du rendez-vous
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Statut</span>
                            <Badge variant={getStatusBadgeVariant(appointment.status)}>
                                {getStatusLabel(appointment.status)}
                            </Badge>
                        </div>

                        <div className="space-y-3 pt-4 border-t">
                            <div className="flex items-center gap-3">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Date:</span>
                                <span>{new Date(appointment.date).toLocaleDateString("fr-FR", {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">Heure:</span>
                                <span>{appointment.start_time} - {appointment.end_time}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Participants
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <User className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Patient</p>
                                <p className="font-medium">{appointment.patient_name || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
                                <Stethoscope className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Médecin</p>
                                <p className="font-medium">{appointment.doctor_name || 'N/A'}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Détails supplémentaires
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground mb-1">Motif de la consultation</p>
                            <p className="p-3 bg-muted rounded-lg">{appointment.reason || 'Aucun motif renseigné'}</p>
                        </div>
                        {appointment.notes && (
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Notes</p>
                                <p className="p-3 bg-muted rounded-lg">{appointment.notes}</p>
                            </div>
                        )}
                        <div className="flex items-center gap-3 pt-4 border-t text-sm text-muted-foreground">
                            <span>Créé le: {new Date(appointment.created_at).toLocaleDateString("fr-FR", {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => router.back()}>
                    Retour à la liste
                </Button>
            </div>
        </div>
    )
}
