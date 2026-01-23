"use client"

import { useState, useEffect } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Stethoscope, UserRound, UserPlus, Settings } from "lucide-react"
import api from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export default function AdminDashboardPage() {
  const { user } = useCurrentUser()
  const [stats, setStats] = useState([
    {
      title: "Utilisateurs",
      icon: Users,
      value: "Chargement...",
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Médecins",
      icon: Stethoscope,
      value: "Chargement...",
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Patients",
      icon: UserRound,
      value: "Chargement...",
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Secretaires",
      icon: UserPlus,
      value: "Chargement...",
      color: "bg-yellow-500/10 text-yellow-600",
    },
  ])
  const [statsPeriod, setStatsPeriod] = useState("daily")
  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
    first_name: "",
    last_name: "",
    role: "",
    phone: "",
    specialty: "",
  })
  const [specialties, setSpecialties] = useState<{ id: number, name: string }[]>([])
  const [newSpecialty, setNewSpecialty] = useState("")
  const { toast } = useToast()

  const fetchStats = async () => {
    try {
      const response = await api.get(`/api/auth/stats/?period=${statsPeriod}`)
      const data = response.data

      const mappedStats = data.map((item: any) => {
        let label = item.label
        let icon = Users
        let color = "bg-blue-500/10 text-blue-600"

        if (item.label.includes('User')) {
          label = item.label.includes('New') ? (statsPeriod === 'daily' ? "Nouveaux Utilisateurs (Jour)" : statsPeriod === 'weekly' ? "Nouveaux Utilisateurs (Semaine)" : "Nouveaux Utilisateurs (Mois)") : "Total Utilisateurs"
          icon = Users
          color = item.label.includes('New') ? "bg-accent/10 text-accent" : "bg-blue-500/10 text-blue-600"
        } else if (item.label.includes('Doctor')) {
          label = "Médecins"
          icon = Stethoscope
          color = "bg-green-500/10 text-green-600"
        } else if (item.label.includes('Patient')) {
          label = "Patients"
          icon = UserRound
          color = "bg-purple-500/10 text-purple-600"
        } else if (item.label.includes('Secretar')) {
          label = "Secrétaires"
          icon = UserPlus
          color = "bg-yellow-500/10 text-yellow-600"
        }

        return {
          title: label,
          icon: icon,
          value: item.value?.toString() || "0",
          color: color,
        }
      })
      setStats(mappedStats)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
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
    fetchStats()
    fetchSpecialties()
  }, [statsPeriod])

  const handleCreateUser = async () => {
    try {
      const userData = {
        ...newUser,
        username: newUser.email,
        password2: newUser.password,
      }
      await api.post('/api/auth/signup/', userData)
      // Reset form
      setNewUser({
        username: "",
        email: "",
        password: "",
        password2: "",
        first_name: "",
        last_name: "",
        role: "",
        phone: "",
        specialty: "",
      })
      // Refetch stats
      // Refetch stats
      fetchStats()
      toast({
        title: "Succès",
        description: "Utilisateur créé avec succès !",
      })
    } catch (error: any) {
      console.error('Failed to create user:', error)
      let errorMsg = "Erreur lors de la création de l'utilisateur"

      if (error.response?.data) {
        const data = error.response.data
        if (data.error) {
          errorMsg = data.error
        } else if (data.username) {
          errorMsg = "Ce nom d'utilisateur (email) est déjà pris"
        } else if (data.email) {
          errorMsg = "Cet email est déjà utilisé"
        } else if (data.password) {
          errorMsg = Array.isArray(data.password) ? data.password[0] : data.password
        } else {
          // Fallback for other validation errors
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

  const handleCreateSpecialty = async () => {
    if (!newSpecialty) return
    try {
      await api.post('/api/auth/specialties/', { name: newSpecialty })
      setNewSpecialty("")
      fetchSpecialties()
      toast({
        title: "Succès",
        description: "Spécialité créée avec succès !",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Échec de la création de la spécialité",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tableau de Bord Administrateur</h1>
          <p className="text-muted-foreground mt-2">Vue d'ensemble et gestion rapide</p>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground">Période :</Label>
          <Select value={statsPeriod} onValueChange={setStatsPeriod}>
            <SelectTrigger className="w-[150px] h-9">
              <SelectValue placeholder="Choisir la période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Aujourd'hui</SelectItem>
              <SelectItem value="weekly">7 derniers jours</SelectItem>
              <SelectItem value="monthly">30 derniers jours</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="pb-5 pt-5">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  {stat.title}
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Créer un nouvel utilisateur
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first_name">Prénom</Label>
                <Input
                  id="first_name"
                  value={newUser.first_name}
                  onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="last_name">Nom</Label>
                <Input
                  id="last_name"
                  value={newUser.last_name}
                  onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="password">Mot de passe</Label>
              <Input
                id="password"
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="phone">Téléphone</Label>
              <Input
                id="phone"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="role">Rôle</Label>
              <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un rôle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="doctor">Médecin</SelectItem>
                  <SelectItem value="secretary">Secrétaire</SelectItem>
                  <SelectItem value="patient">Patient</SelectItem>
                  <SelectItem value="admin">Administrateur</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {newUser.role === 'doctor' && (
              <div>
                <Label htmlFor="specialty">Spécialité</Label>
                <Select value={newUser.specialty} onValueChange={(value) => setNewUser({ ...newUser, specialty: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une spécialité" />
                  </SelectTrigger>
                  <SelectContent>
                    {specialties.map((s) => (
                      <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <Button onClick={handleCreateUser} className="w-full">
              Créer l'utilisateur
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Getion du système
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                Gérer les rôles
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.location.href = '/dashboard/admin/settings'}
              >
                Paramètres système
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Logs d'audit
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Sauvegarde & Restauration
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Gérer les Spécialités
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Nouvelle spécialité..."
                value={newSpecialty}
                onChange={(e) => setNewSpecialty(e.target.value)}
              />
              <Button onClick={handleCreateSpecialty}>Ajouter</Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {specialties.map((s) => (
                <div key={s.id} className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm flex items-center gap-2 border">
                  {s.name}
                  <button
                    onClick={async () => {
                      if (confirm(`Supprimer ${s.name} ?`)) {
                        await api.delete(`/api/auth/specialties/${s.id}/`)
                        fetchSpecialties()
                      }
                    }}
                    className="hover:text-destructive"
                  >×</button>
                </div>
              ))}
              {specialties.length === 0 && <p className="text-xs text-muted-foreground italic">Aucune spécialité définie</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}