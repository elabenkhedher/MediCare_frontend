import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Patient, User as UserType } from "@/types"
import { User, Mail, Phone, Calendar, MapPin, Heart, AlertCircle, Edit } from "lucide-react"
import { EditProfileModal } from "./EditProfileModal"

interface PatientProfileProps {
    patient: Patient
    user: UserType
    onRefresh?: () => void
}

export function PatientProfile({ patient, user, onRefresh }: PatientProfileProps) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl">{patient.first_name} {patient.last_name}</CardTitle>
                            <p className="text-muted-foreground">Patient</p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={() => setIsEditModalOpen(true)}
                    >
                        <Edit className="h-4 w-4" />
                        Modifier le profil
                    </Button>
                </CardHeader>
                <CardContent className="grid gap-6 px-6 py-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Mail className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">E-mail</p>
                                <p className="font-medium">{patient.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Phone className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Téléphone</p>
                                <p className="font-medium">{patient.phone || "Non renseigné"}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Calendar className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Date de naissance</p>
                                <p className="font-medium">{patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString("fr-FR") : "Non renseignée"}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Heart className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Groupe sanguin</p>
                                <p className="font-medium">{patient.blood_type || "Non renseigné"}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg text-wrap overflow-hidden">
                            <MapPin className="h-5 w-5 text-primary shrink-0" />
                            <div>
                                <p className="text-xs text-muted-foreground">Adresse</p>
                                <p className="font-medium">
                                    {[patient.address, patient.city, patient.postal_code, patient.country].filter(Boolean).join(", ")}
                                </p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <EditProfileModal
                user={user}
                patient={patient}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={() => onRefresh?.()}
            />



            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-primary" />
                        Contact d'urgence
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {/* If we had emergency contact fields in the Patient interface, we would show them here */}
                    <p className="text-sm text-muted-foreground italic">Aucun contact d'urgence renseigné</p>
                </CardContent>
            </Card>
        </div>
    )
}
