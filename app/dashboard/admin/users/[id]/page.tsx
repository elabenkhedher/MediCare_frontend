"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, User, Mail, Phone, Shield, Edit2, Save, X } from "lucide-react"
import api from "@/lib/api"
import { User as UserType } from "@/types"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/components/ui/use-toast"

export default function UserDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const [user, setUser] = useState<UserType | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isEditing, setIsEditing] = useState(false)
    const [editedUser, setEditedUser] = useState<Partial<UserType>>({})
    const [specialties, setSpecialties] = useState<{ id: number, name: string }[]>([])

    useEffect(() => {
        const fetchUser = async () => {
            try {
                setLoading(true)
                const response = await api.get<UserType>(`/api/auth/users/${params.id}/`)
                setUser(response.data)
                setEditedUser(response.data)
            } catch {
                setError("Erreur lors du chargement des détails de l'utilisateur")
            } finally {
                setLoading(false)
            }
        }

        const fetchSpecialties = async () => {
            try {
                const response = await api.get('/api/auth/specialties/')
                const data = response.data
                setSpecialties(Array.isArray(data) ? data : data.results || [])
            } catch (error) {
                console.error('Failed to fetch specialties:', error)
            }
        }

        if (params.id) {
            fetchUser()
            fetchSpecialties()
        }
    }, [params.id])

    const handleSave = async () => {
        try {
            const response = await api.patch(`/api/auth/users/${params.id}/`, editedUser)
            setUser(response.data)
            setIsEditing(false)
            toast({
                title: "Succès",
                description: "Utilisateur mis à jour avec succès",
            })
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Échec de la mise à jour de l'utilisateur",
            })
        }
    }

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
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Informations personnelles
                        </CardTitle>
                        {!isEditing && (
                            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
                                <Edit2 className="h-4 w-4 mr-2" />
                                Modifier
                            </Button>
                        )}
                        {isEditing && (
                            <div className="flex gap-2">
                                <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                                    <X className="h-4 w-4 mr-2" />
                                    Annuler
                                </Button>
                                <Button size="sm" onClick={handleSave}>
                                    <Save className="h-4 w-4 mr-2" />
                                    Enregistrer
                                </Button>
                            </div>
                        )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                                <User className="h-8 w-8 text-primary" />
                            </div>
                            <div className="flex-1">
                                {isEditing ? (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label htmlFor="first_name">Prénom</Label>
                                            <Input
                                                id="first_name"
                                                value={editedUser.first_name || ""}
                                                onChange={(e) => setEditedUser({ ...editedUser, first_name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label htmlFor="last_name">Nom</Label>
                                            <Input
                                                id="last_name"
                                                value={editedUser.last_name || ""}
                                                onChange={(e) => setEditedUser({ ...editedUser, last_name: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <h2 className="text-xl font-semibold">{user.first_name} {user.last_name}</h2>
                                        <Badge variant={getRoleBadgeVariant(user.role)}>
                                            {getRoleLabel(user.role)}
                                        </Badge>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="space-y-3 pt-4 border-t">
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                                    {isEditing ? (
                                        <div className="w-full flex flex-col gap-1">
                                            <Label className="text-xs text-muted-foreground">Email</Label>
                                            <Input
                                                type="email"
                                                value={editedUser.email || ""}
                                                onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                                            />
                                        </div>
                                    ) : (
                                        <span>{user.email}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                                    {isEditing ? (
                                        <div className="w-full flex flex-col gap-1">
                                            <Label className="text-xs text-muted-foreground">Téléphone</Label>
                                            <Input
                                                value={editedUser.phone || ""}
                                                onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                                            />
                                        </div>
                                    ) : (
                                        <span>{user.phone || 'Non renseigné'}</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <Shield className="h-4 w-4 text-muted-foreground" />
                                    <span>ID: {user.id}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Détails professionnels</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Rôle</span>
                            <Badge variant={getRoleBadgeVariant(user.role)}>
                                {getRoleLabel(user.role)}
                            </Badge>
                        </div>
                        {user.role === 'doctor' && (
                            <div className="flex flex-col gap-2 border-t pt-4">
                                <Label>Spécialité</Label>
                                {isEditing ? (
                                    <Select
                                        value={editedUser.specialty?.toString() || ""}
                                        onValueChange={(value) => setEditedUser({ ...editedUser, specialty: parseInt(value) })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Sélectionner une spécialité" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {specialties.map((s) => (
                                                <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                ) : (
                                    <span className="font-medium">{user.specialty_name || 'Aucune'}</span>
                                )}
                            </div>
                        )}
                        <div className="flex items-center justify-between border-t pt-4">
                            <span className="text-muted-foreground">En consultation</span>
                            <Badge variant={user.is_in_consultation ? "default" : "secondary"}>
                                {user.is_in_consultation ? "Oui" : "Non"}
                            </Badge>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => router.push('/dashboard/admin/users')}>
                    Retour à la liste
                </Button>
            </div>
        </div>
    )
}
