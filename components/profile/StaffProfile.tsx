import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { User } from "@/types"
import { User as UserIcon, Mail, Phone, Shield, Edit } from "lucide-react"
import { EditProfileModal } from "./EditProfileModal"

interface StaffProfileProps {
    user: User
    onRefresh?: () => void
}

const ROLE_MAP: Record<string, string> = {
    doctor: "Médecin",
    secretary: "Secrétaire",
    patient: "Patient",
    admin: "Administrateur",
}

export function StaffProfile({ user, onRefresh }: StaffProfileProps) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                            <UserIcon className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl">{user.first_name} {user.last_name}</CardTitle>
                            <p className="text-muted-foreground">{ROLE_MAP[user.role] || user.role}</p>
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
                                <p className="font-medium">{user.email}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Phone className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Téléphone</p>
                                <p className="font-medium">{user.phone || "Non renseigné"}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Shield className="h-5 w-5 text-primary" />
                            <div>
                                <p className="text-xs text-muted-foreground">Rôle système</p>
                                <p className="font-medium">{ROLE_MAP[user.role] || user.role}</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>




            <EditProfileModal
                user={user}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={() => onRefresh?.()}
            />
        </div>
    )
}
