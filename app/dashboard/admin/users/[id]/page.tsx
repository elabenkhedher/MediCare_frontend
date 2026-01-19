"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, User, Mail, Phone, Shield } from "lucide-react"
import api from "@/lib/api"
import { User as UserType } from "@/types"

export default function UserDetailPage() {
    const params = useParams()
    const router = useRouter()
    const [user, setUser] = useState<UserType | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                setLoading(true)
                const response = await api.get<UserType>(`/api/auth/users/${params.id}/`)
                setUser(response.data)
            } catch {
                setError("Erreur lors du chargement des détails de l'utilisateur")
            } finally {
                setLoading(false)
            }
        }

        if (params.id) {
            fetchUser()
        }
    }, [params.id])

    const getRoleBadgeVariant = (role: string) => {
        switch (role) {
            case 'admin':
                return 'destructive'
            case 'doctor':
                return 'default'
            case 'secretary':
                return 'secondary'
            case 'patient':
                return 'outline'
            default:
                return 'secondary'
        }
    }

    const getRoleLabel = (role: string) => {
        switch (role) {
            case 'admin':
                return 'Administrateur'
            case 'doctor':
                return 'Médecin'
            case 'secretary':
                return 'Secrétaire'
            case 'patient':
                return 'Patient'
            default:
                return role
        }
    }

    if (loading) return <div className="flex items-center justify-center h-64">Chargement...</div>
    if (error) return <div className="text-destructive text-center h-64 flex items-center justify-center">{error}</div>
    if (!user) return <div className="text-center h-64 flex items-center justify-center">Utilisateur non trouvé</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold">Détails de l'utilisateur</h1>
                    <p className="text-muted-foreground mt-1">Informations complètes sur l'utilisateur</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Informations personnelles
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-8 w-8 text-primary" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">{user.first_name} {user.last_name}</h2>
                                <Badge variant={getRoleBadgeVariant(user.role)}>
                                    {getRoleLabel(user.role)}
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-3 pt-4 border-t">
                            <div className="flex items-center gap-3">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span>{user.email}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span>{user.phone || 'Non renseigné'}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Shield className="h-4 w-4 text-muted-foreground" />
                                <span>ID: {user.id}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Statut du compte</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">En consultation</span>
                            <Badge variant={user.is_in_consultation ? "default" : "secondary"}>
                                {user.is_in_consultation ? "Oui" : "Non"}
                            </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Rôle</span>
                            <Badge variant={getRoleBadgeVariant(user.role)}>
                                {getRoleLabel(user.role)}
                            </Badge>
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
