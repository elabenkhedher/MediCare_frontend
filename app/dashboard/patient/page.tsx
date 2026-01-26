"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Stethoscope, Pill, FileText, Clock } from "lucide-react"
import api from "@/lib/api"
import { appointmentService } from "@/services/appointment.service"
import { prescriptionService } from "@/services/prescription.service"
import type { Appointment, Prescription } from "@/types"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { AppointmentForm } from "@/components/appointments"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"

export default function PatientDashboardPage() {
  const { user } = useCurrentUser()
  const router = useRouter()
  const [statsPeriod, setStatsPeriod] = useState("daily")
  const [stats, setStats] = useState([
    {
      title: "Rendez-vous",
      icon: Calendar,
      value: "Chargement...",
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Ordonnances",
      icon: Pill,
      value: "Chargement...",
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Consultations",
      icon: Stethoscope,
      value: "Chargement...",
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "En attente",
      icon: Clock,
      value: "Chargement...",
      color: "bg-orange-500/10 text-orange-600",
    },
  ])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [doctors, setDoctors] = useState<any[]>([])
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<string>("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const [statsRes, aptsRes, prescriptionsRes, usersRes] = await Promise.all([
          api.get(`/api/auth/stats/?period=${statsPeriod}`),
          appointmentService.getAppointments(),
          prescriptionService.getPrescriptions(),
          api.get('/api/auth/users/')
        ])

        // Filter doctors
        const allUsers = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data.results || [])
        setDoctors(allUsers.filter((u: any) => u.role === 'doctor'))

        // Handle stats
        setStats(statsRes.data.map((item: any) => {
          let icon = Calendar
          let label = item.label
          let color = "bg-primary/10 text-primary"

          if (item.label.includes('Confirmed Appointments')) {
            icon = Calendar;
            label = statsPeriod === 'daily' ? "Rendez-vous (Aujourd'hui)" : statsPeriod === 'weekly' ? "Rendez-vous (Semaine)" : "Rendez-vous (Mois)"
            color = "bg-blue-500/10 text-blue-600"
          }
          else if (item.label.includes('Prescription')) {
            icon = Pill;
            label = statsPeriod === 'daily' ? "Ordonnances (Aujourd'hui)" : statsPeriod === 'weekly' ? "Ordonnances (Semaine)" : "Ordonnances (Mois)"
            color = "bg-green-500/10 text-green-600"
          }
          else if (item.label.includes('Consultation')) {
            icon = Stethoscope;
            label = statsPeriod === 'daily' ? "Consultations (Aujourd'hui)" : statsPeriod === 'weekly' ? "Consultations (Semaine)" : "Consultations (Mois)"
            color = "bg-purple-500/10 text-purple-600"
          }
          else if (item.label.includes('Pending Requests')) {
            icon = Clock;
            label = "Demandes en attente";
            color = "bg-orange-500/10 text-orange-600"
          }

          return {
            title: label,
            icon: icon,
            value: item.value?.toString() || "0",
            color: color,
          }
        }))

        // Handle appointments (future and pending/confirmed)
        const today = new Date().toISOString().split('T')[0]
        setAppointments(aptsRes.filter(a => a.date >= today && a.status !== 'cancelled').slice(0, 5))

        // Handle prescriptions (latest ones)
        setPrescriptions(prescriptionsRes.slice(0, 5))
      } catch (error) {
        console.error('Failed to fetch patient data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [statsPeriod, user])

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Bienvenue, <span className="text-primary">{user?.first_name} !</span>
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-muted-foreground font-medium italic">Votre compagnon de santé digital personnalisé.</p>
            <div className="flex items-center gap-2 bg-card/50 backdrop-blur-md px-3 py-1.5 rounded-xl border border-border/50">
              <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground font-bold">Période</Label>
              <Select value={statsPeriod} onValueChange={setStatsPeriod}>
                <SelectTrigger className="w-[120px] h-7 border-none bg-transparent shadow-none focus:ring-0 text-xs font-bold">
                  <SelectValue placeholder="Période" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/50 shadow-2xl">
                  <SelectItem value="daily">Aujourd'hui</SelectItem>
                  <SelectItem value="weekly">Cette semaine</SelectItem>
                  <SelectItem value="monthly">Ce mois</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-bold">
                <Calendar className="h-5 w-5" />
                Prendre rendez-vous
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl glass border-none shadow-2xl rounded-3xl overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Prendre un nouveau rendez-vous</DialogTitle>
              </DialogHeader>
              <div className="py-6 space-y-6">
                <div>
                  <Label className="text-sm font-bold text-primary mb-3 block ml-1">Choisissez votre médecin de confiance</Label>
                  <Select onValueChange={(v) => setSelectedDoctorForBooking(v)}>
                    <SelectTrigger className="h-12 rounded-xl border-border/50 bg-white/50">
                      <SelectValue placeholder="Sélectionner un médecin" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/50">
                      {doctors.map((d: any) => (
                        <SelectItem key={d.id} value={d.id.toString()}>
                          Dr. {d.first_name} {d.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedDoctorForBooking && (
                  <div className="animate-in stagger-1">
                    <AppointmentForm
                      patientId={user?.patient_id?.toString()}
                      doctorId={selectedDoctorForBooking}
                      onSuccess={() => window.location.reload()}
                    />
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="glass-card border-none bg-card p-6 rounded-[2rem]">
              <div className="flex justify-between items-center mb-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
              <Skeleton className="h-8 w-16" />
            </Card>
          ))
        ) : (
          stats.map((stat, index) => {
            const Icon = stat.icon
            const colors = [
              "from-blue-500/20 to-blue-600/5 text-blue-600 border-blue-200/50",
              "from-emerald-500/20 to-emerald-600/5 text-emerald-600 border-emerald-200/50",
              "from-purple-500/20 to-purple-600/5 text-purple-600 border-purple-200/50",
              "from-orange-500/20 to-orange-600/5 text-orange-600 border-orange-200/50"
            ]
            const colorClass = colors[index % colors.length];
            return (
              <Card key={stat.title} className={cn("glass-card border-none bg-gradient-to-br animate-in", colorClass, "stagger-" + (index % 4 + 1))}>
                <CardHeader className="pb-2 pt-6">
                  <CardTitle className="text-[10px] uppercase font-bold tracking-widest flex items-center justify-between opacity-80 font-black">
                    {stat.title}
                    <div className="p-2 rounded-lg bg-white/50 backdrop-blur-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pb-6">
                  <div className="text-3xl font-black tracking-tight">{stat.value}</div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="glass border-none shadow-2xl animate-in stagger-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Calendar className="h-5 w-5" />
              </div>
              Mes Prochains Rendez-vous
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white/40 backdrop-blur-sm rounded-2xl border border-border/50">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-xl" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                    <Skeleton className="h-6 w-20 rounded-lg" />
                  </div>
                ))
              ) : appointments.length > 0 ? appointments.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between p-4 bg-white/40 backdrop-blur-sm rounded-2xl border border-border/50 hover:border-primary/30 transition-all hover:shadow-md group">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary border border-primary/10">
                      <Calendar className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground group-hover:text-primary transition-colors">{apt.doctor_name || "Médecin"}</p>
                      <p className="text-xs font-semibold text-muted-foreground flex items-center gap-2 mt-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(apt.date).toLocaleDateString("fr-FR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} à {apt.start_time.substring(0, 5)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    apt.status === 'confirmed' ? 'default' :
                      apt.status === 'pending' ? 'outline' :
                        apt.status === 'completed' ? 'secondary' : 'destructive'
                  } className="px-3 h-6 text-[10px] uppercase font-black tracking-widest rounded-lg">
                    {apt.status === 'pending' ? 'En attente' : apt.status === 'confirmed' ? 'Confirmé' : apt.status === 'completed' ? 'Terminé' : apt.status}
                  </Badge>
                </div>
              )) : (
                <div className="text-center py-12 flex flex-col items-center">
                  <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                    <Calendar className="h-8 w-8 text-muted-foreground opacity-20" />
                  </div>
                  <p className="text-sm font-bold text-muted-foreground">Aucun rendez-vous prévu</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="glass border-none shadow-2xl animate-in stagger-3">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-accent/10 text-accent">
                <Pill className="h-5 w-5" />
              </div>
              Dernières Ordonnances
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 bg-white/40 backdrop-blur-sm rounded-2xl border border-border/50 flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded-xl" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                    <Skeleton className="h-5 w-16 rounded-lg" />
                  </div>
                ))
              ) : prescriptions.length > 0 ? (
                prescriptions.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 bg-white/40 backdrop-blur-sm rounded-2xl border border-border/50 hover:border-accent/30 transition-all hover:shadow-md cursor-pointer group"
                    onClick={() => router.push(`/prescriptions/${p.id}`)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 flex items-center justify-center text-accent border border-accent/10">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-foreground group-hover:text-accent transition-colors">Ordonnance {p.patient_name || user?.first_name || ""}</p>
                          <p className="text-xs font-semibold text-muted-foreground mt-1">
                            Par Dr. {p.doctor_name || "Inconnu"} · {new Date(p.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="px-2 h-5 text-[10px] font-black border-accent/30 text-accent rounded-lg">
                        {p.items?.length || 0} ITEMS
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 flex flex-col items-center">
                  <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                    <Pill className="h-8 w-8 text-muted-foreground opacity-20" />
                  </div>
                  <p className="text-sm font-bold text-muted-foreground">Aucune ordonnance trouvée</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  )
}
