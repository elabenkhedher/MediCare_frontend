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

export default function AdminUsersPage() {
    const router = useRouter()
    const { user } = useCurrentUser()
    const [users, setUsers] = useState<User[]>([])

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

    const handleDeleteUser = async (userId: string) => {
        if (confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/api/auth/users/${userId}/`)
                fetchUsers()
            } catch (error) {
                console.error('Failed to delete user:', error)
            }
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
        </div>
    )
}
