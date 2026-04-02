"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, Users, Eye, UserPlus, X } from "lucide-react"
import api from "@/lib/api"
import { User } from "@/types"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/use-toast"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

export default function AdminUsersPage() {
    const router = useRouter()
    const { user } = useCurrentUser()
    const [users, setUsers] = useState<User[]>([])
    const [userToDelete, setUserToDelete] = useState<string | null>(null)
    const { toast } = useToast()
    const [showForm, setShowForm] = useState(false)
    const [specialties, setSpecialties] = useState<{ id: number, name: string }[]>([])
    const [newUser, setNewUser] = useState({
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        role: "patient",
        phone: "",
        specialty: "",
    })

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

    const fetchSpecialties = async () => {
        try {
            const response = await api.get('/api/auth/specialties/')
            const data = response.data
            setSpecialties(Array.isArray(data) ? data : data.results || [])
        } catch (error) {
            console.error('Failed to fetch specialties:', error)
        }
    }

    useEffect(() => {
        fetchUsers()
        fetchSpecialties()
    }, [])

    const handleDeleteUser = (userId: string) => {
        setUserToDelete(userId)
    }

    const handleCreateUser = async () => {
        try {
            const userData = {
                ...newUser,
                username: newUser.email,
                password2: newUser.password,
            }
            await api.post('/api/auth/signup/', userData)
            setNewUser({
                email: "",
                password: "",
                first_name: "",
                last_name: "",
                role: "patient",
                phone: "",
                specialty: "",
            })
            fetchUsers()
            setShowForm(false)
            toast({
                title: "Succès",
                description: "Utilisateur créé avec succès !",
            })
        } catch (error: any) {
            console.error('Failed to create user:', error)
            let errorMsg = "Erreur lors de la création de l'utilisateur"
            if (error.response?.data) {
                const data = error.response.data
                if (data.error) errorMsg = data.error
                else if (data.username) errorMsg = "Ce nom d'utilisateur (email) est déjà pris"
                else if (data.email) errorMsg = "Cet email est déjà utilisé"
                else {
                    const entries = Object.entries(data);
                    if (entries.length > 0) {
                        const [key, value] = entries[0];
                        errorMsg = `${key}: ${Array.isArray(value) ? value[0] : value}`;
                    }
                }
            }
            toast({
                variant: "destructive",
                title: "Erreur",
                description: errorMsg,
            })
        }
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
        } catch (error: any) {
            console.error('Failed to delete user:', error)
            let errorMsg = "Erreur lors de la suppression de l'utilisateur"
            if (error.response?.data?.error) {
                errorMsg = error.response.data.error
            }
            toast({
                variant: "destructive",
                title: "Erreur",
                description: errorMsg,
            })
        } finally {
            setUserToDelete(null)
        }
    }

    return (
        <div className="space-y-10 pb-16">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                        Gestion des <span className="text-primary">Utilisateurs</span>
                    </h1>
                    <p className="text-muted-foreground font-medium italic mt-2">Administration et contrôle des accès du personnel et des patients.</p>
                </div>
                <Button
                    onClick={() => setShowForm(!showForm)}
                    variant={showForm ? "outline" : "default"}
                    className={cn(
                        "h-12 px-6 rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 gap-3 font-bold",
                        !showForm && "shadow-primary/20"
                    )}
                >
                    {showForm ? <X className="h-5 w-5" /> : <Users className="h-5 w-5" />}
                    {showForm ? "Annuler" : "Nouvel Utilisateur"}
                </Button>
            </div>

            <Dialog open={showForm} onOpenChange={setShowForm}>
                <DialogContent className="sm:max-w-[600px] glass border-none shadow-2xl p-8 rounded-3xl">
                    <DialogHeader className="pb-4">
                        <DialogTitle className="flex items-center gap-4 text-2xl font-black">
                            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                                <UserPlus className="h-6 w-6" />
                            </div>
                            Nouvel Utilisateur
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="first_name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Prénom</Label>
                                <Input
                                    id="first_name"
                                    className="h-12 rounded-xl border-border/50 bg-muted/30 focus:bg-background transition-all"
                                    placeholder="ex: Jean"
                                    value={newUser.first_name}
                                    onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="last_name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Nom</Label>
                                <Input
                                    id="last_name"
                                    className="h-12 rounded-xl border-border/50 bg-muted/30 focus:bg-background transition-all"
                                    placeholder="ex: Dupont"
                                    value={newUser.last_name}
                                    onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Email professionnel</Label>
                            <Input
                                id="email"
                                type="email"
                                className="h-12 rounded-xl border-border/50 bg-muted/30 focus:bg-background transition-all"
                                placeholder="nom@medicarehub.tn"
                                value={newUser.email}
                                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Mot de passe</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    className="h-12 rounded-xl border-border/50 bg-muted/30 focus:bg-background transition-all"
                                    placeholder="••••••••"
                                    value={newUser.password}
                                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Téléphone</Label>
                                <Input
                                    id="phone"
                                    className="h-12 rounded-xl border-border/50 bg-muted/30 focus:bg-background transition-all"
                                    placeholder="71 000 000"
                                    value={newUser.phone}
                                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="role" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Rôle</Label>
                                <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                                    <SelectTrigger className="h-12 rounded-xl border-border/50 bg-muted/30">
                                        <SelectValue placeholder="Sélectionner un rôle" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        <SelectItem value="doctor">Médecin</SelectItem>
                                        <SelectItem value="secretary">Secrétaire</SelectItem>
                                        <SelectItem value="patient">Patient</SelectItem>
                                        <SelectItem value="admin">Administrateur</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {newUser.role === 'doctor' && (
                                <div className="space-y-2 animate-in slide-in-from-left-4">
                                    <Label htmlFor="specialty" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Spécialité</Label>
                                    <Select value={newUser.specialty} onValueChange={(value) => setNewUser({ ...newUser, specialty: value })}>
                                        <SelectTrigger className="h-12 rounded-xl border-border/50 bg-muted/30">
                                            <SelectValue placeholder="Spécialité" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            {specialties.map((s) => (
                                                <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                        </div>
                        <Button
                            onClick={handleCreateUser}
                            className="w-full h-14 rounded-2xl font-black text-lg shadow-2xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98] mt-4"
                        >
                            <UserPlus className="h-6 w-6 mr-3" />
                            Créer le compte
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <Card className="glass border-none shadow-2xl animate-in delay-200 overflow-hidden">
                <CardHeader className="pb-6">
                    <CardTitle className="flex items-center gap-3 text-2xl font-black">
                        <div className="p-2.5 rounded-2xl bg-primary/10 text-primary">
                            <Users className="h-6 w-6" />
                        </div>
                        Répertoire des comptes
                    </CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-muted/50 hover:bg-transparent">
                                <TableRow className="hover:bg-transparent border-border/50">
                                    <TableHead className="pl-8 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Utilisateur</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Rôle & Groupe</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Expertise</TableHead>
                                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Coordonnées</TableHead>
                                    <TableHead className="text-right pr-8 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((u) => (
                                    <TableRow key={u.id} className="group border-border/40 hover:bg-primary/5 transition-all">
                                        <TableCell className="pl-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary font-black border border-primary/10 group-hover:scale-110 transition-transform">
                                                    {u.first_name[0]}{u.last_name[0]}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-foreground text-sm">{u.first_name} {u.last_name}</div>
                                                    <div className="text-[11px] font-medium text-muted-foreground/70 lowercase italic">{u.email}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={cn(
                                                "px-2 h-6 text-[9px] uppercase font-black tracking-widest rounded-lg border-none",
                                                u.role === 'admin' ? "bg-rose-100 text-rose-700" :
                                                    u.role === 'doctor' ? "bg-emerald-100 text-emerald-700" :
                                                        u.role === 'secretary' ? "bg-blue-100 text-blue-700" : "bg-muted text-muted-foreground"
                                            )}>
                                                {u.role === 'doctor' ? 'Médecin' :
                                                    u.role === 'secretary' ? 'Secrétaire' :
                                                        u.role === 'patient' ? 'Patient' :
                                                            u.role === 'admin' ? 'Administrateur' : u.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-[11px] font-bold text-foreground/80 italic">
                                                {u.specialty_name || 'Personnel Général'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-xs font-black text-muted-foreground tabular-nums opacity-60">
                                                {u.phone || 'Non renseigné'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right pr-8">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-all"
                                                    onClick={() => router.push(`/dashboard/admin/users/${u.id}`)}
                                                >
                                                    <Eye className="h-5 w-5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-10 w-10 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all"
                                                    onClick={() => handleDeleteUser(u.id)}
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
                <AlertDialogContent className="glass border-none shadow-2xl rounded-3xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold">Confirmer la suppression ?</AlertDialogTitle>
                        <AlertDialogDescription className="font-medium italic">
                            Cette action est irréversible. Toutes les données associées à cet utilisateur seront définitivement effacées du système.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:gap-0">
                        <AlertDialogCancel className="rounded-xl border-border/50 font-bold">Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDeleteUser} className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black uppercase text-[10px] tracking-widest px-6 shadow-xl shadow-rose-100">
                            Supprimer définitivement
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
