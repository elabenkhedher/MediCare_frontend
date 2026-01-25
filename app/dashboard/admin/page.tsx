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
import { cn } from "@/lib/utils"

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
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Tableau de <span className="text-primary">Bord</span>
          </h1>
          <p className="text-muted-foreground mt-1 font-medium italic">Bienvenue dans votre centre de contrôle MediCareHub.</p>
        </div>
        <div className="flex items-center gap-3 bg-card/50 backdrop-blur-md p-2 rounded-2xl border border-border/50">
          <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-2">Période</Label>
          <Select value={statsPeriod} onValueChange={setStatsPeriod}>
            <SelectTrigger className="w-[160px] h-10 border-none bg-transparent shadow-none focus:ring-0 font-semibold">
              <SelectValue placeholder="Choisir la période" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-border/50 shadow-2xl">
              <SelectItem value="daily">Aujourd'hui</SelectItem>
              <SelectItem value="weekly">7 derniers jours</SelectItem>
              <SelectItem value="monthly">30 derniers jours</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const colors = [
            "from-blue-500/20 to-blue-600/5 text-blue-600 border-blue-200/50",
            "from-emerald-500/20 to-emerald-600/5 text-emerald-600 border-emerald-200/50",
            "from-purple-500/20 to-purple-600/5 text-purple-600 border-purple-200/50",
            "from-amber-500/20 to-amber-600/5 text-amber-600 border-amber-200/50",
            "from-rose-500/20 to-rose-600/5 text-rose-600 border-rose-200/50"
          ]
          const colorClass = colors[index % colors.length];

          return (
            <Card key={stat.title} className={cn("glass-card border-none bg-gradient-to-br animate-in", colorClass, "stagger-" + (index % 4 + 1))}>
              <CardHeader className="pb-2 pt-6">
                <CardTitle className="text-[10px] uppercase font-bold tracking-widest flex items-center justify-between opacity-80">
                  {stat.title}
                  <div className={cn("p-2 rounded-lg bg-white/50 backdrop-blur-sm")}>
                    <Icon className="h-4 w-4" />
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-6">
                <div className="text-3xl font-black tracking-tight">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass border-none shadow-2xl animate-in stagger-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <UserPlus className="h-5 w-5" />
              </div>
              Nouvel Utilisateur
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

        <Card className="glass border-none shadow-2xl animate-in stagger-3">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Settings className="h-5 w-5" />
              </div>
              Gestion du Système
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3">
              {[
                { label: "Gérer les rôles", action: () => { } },
                { label: "Paramètres système", action: () => window.location.href = '/dashboard/admin/settings' },
                { label: "Logs d'audit", action: () => { } },
                { label: "Sauvegarde & Restauration", action: () => { } }
              ].map((item, i) => (
                <Button
                  key={i}
                  variant="outline"
                  className="w-full justify-start h-12 rounded-xl border-primary/10 hover:bg-primary/5 hover:text-primary transition-all font-medium"
                  onClick={item.action}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-none shadow-2xl animate-in stagger-4">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-accent/10 text-accent">
                <Settings className="h-5 w-5" />
              </div>
              Spécialités Médicales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-2 p-1 bg-muted/50 rounded-2xl border border-border/50">
              <Input
                placeholder="Nouvelle spécialité..."
                className="border-none bg-transparent shadow-none focus-visible:ring-0 font-medium"
                value={newSpecialty}
                onChange={(e) => setNewSpecialty(e.target.value)}
              />
              <Button onClick={handleCreateSpecialty} className="rounded-xl px-6 font-bold shadow-lg shadow-primary/10">Ajouter</Button>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {specialties.map((s) => (
                <div key={s.id} className="group bg-white/50 backdrop-blur-sm text-foreground px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-3 border border-border/50 hover:border-primary/30 transition-all hover:shadow-md">
                  {s.name}
                  <button
                    onClick={async () => {
                      if (confirm(`Supprimer ${s.name} ?`)) {
                        await api.delete(`/api/auth/specialties/${s.id}/`)
                        fetchSpecialties()
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                  >×</button>
                </div>
              ))}
              {specialties.length === 0 && <p className="text-xs text-muted-foreground italic px-2">Aucune spécialité définie</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
