"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Users, Eye } from "lucide-react"
import api from "@/lib/api"
import { User } from "@/types"
import { useToast } from "@/components/ui/use-toast"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function AdminUsersPage() {
    const router = useRouter()
    const { user } = useCurrentUser()
    const [users, setUsers] = useState<User[]>([])
    const [userToDelete, setUserToDelete] = useState<string | null>(null)
    const { toast } = useToast()

    const fetchUsers = async () => {
        try {
            const response = await api.get<any>('/api/auth/users/')
            const data = response.data
            // Handle both array and paginated response
            setUsers(Array.isArray(data) ? data : data.results || [])
        } catch (error) {
            console.error('Failed to fetch users:', error)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const handleDeleteUser = (userId: string) => {
        setUserToDelete(userId)
    }

    const confirmDeleteUser = async () => {
        if (!userToDelete) return
        try {
            await api.delete(`/api/auth/users/${userToDelete}/`)
            fetchUsers()
            toast({
                title: "Succès",
                description: "Utilisateur supprimé avec succès",
            })
        } catch (error) {
            console.error('Failed to delete user:', error)
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Erreur lors de la suppression de l'utilisateur",
            })
        } finally {
            setUserToDelete(null)
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Liste des Utilisateurs</h1>
                <p className="text-muted-foreground mt-2">Vue d'overview de tous les utilisateurs enregistrés</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Tous les utilisateurs
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nom complet</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Rôle</TableHead>
                                <TableHead>Spécialité</TableHead>
                                <TableHead>Téléphone</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((u) => (
                                <TableRow key={u.id}>
                                    <TableCell>{u.first_name} {u.last_name}</TableCell>
                                    <TableCell>{u.email}</TableCell>
                                    <TableCell className="capitalize">{
                                        u.role === 'doctor' ? 'Médecin' :
                                            u.role === 'secretary' ? 'Secrétaire' :
                                                u.role === 'patient' ? 'Patient' :
                                                    u.role === 'admin' ? 'Administrateur' : u.role
                                    }</TableCell>
                                    <TableCell>{u.specialty_name || '-'}</TableCell>
                                    <TableCell>{u.phone || '-'}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => router.push(`/dashboard/admin/users/${u.id}`)}
                                            >
                                                <Eye className="h-4 w-4 mr-1" />
                                                Détail
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleDeleteUser(u.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est irréversible. Cela supprimera définitivement cet utilisateur et toutes ses données associées.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteUser} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
