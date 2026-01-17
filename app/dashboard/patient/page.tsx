"use client"

import { useState, useEffect } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Stethoscope, Pill, FileText, Clock } from "lucide-react"
import api from "@/lib/api"
import { appointmentService } from "@/services/appointment.service"
import { prescriptionService } from "@/services/prescription.service"
import type { Appointment, Prescription } from "@/types"
import { Badge } from "@/components/ui/badge"

export default function PatientDashboardPage() {
  const { user } = useCurrentUser()
  const [stats, setStats] = useState([
    {
      title: "Rendez-vous à venir",
      icon: Calendar,
      value: "Chargement...",
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Ordonnances actives",
      icon: Pill,
      value: "Chargement...",
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Dossiers médicaux",
      icon: FileText,
      value: "Chargement...",
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Consultations",
      icon: Stethoscope,
      value: "Chargement...",
      color: "bg-orange-500/10 text-orange-600",
    },
  ])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const [statsRes, aptsRes, prescriptionsRes] = await Promise.all([
          api.get('/api/auth/stats/'),
          appointmentService.getAppointments(),
          prescriptionService.getPrescriptions()
        ])

        // Handle stats
        setStats(statsRes.data.map((item: any) => {
          let icon = Calendar
          let label = item.label
          if (item.label.includes('Appointment')) { icon = Calendar; label = "Rendez-vous"; }
          else if (item.label.includes('Record')) { icon = FileText; label = "Dossiers"; }
          else if (item.label.includes('Prescription') || item.label.includes('Request')) { icon = Pill; label = "Ordonnances"; }
          else if (item.label.includes('Consultation')) { icon = Stethoscope; label = "Consultations"; }

          return {
            title: label,
            icon: icon,
            value: item.value?.toString() || "0",
            color: item.color.replace('text-', '') === item.color ? 'bg-primary/10 text-primary' : item.color.replace('text-', 'bg-') + '/10 ' + item.color,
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
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bienvenue, {user?.first_name} !</h1>
        <p className="text-muted-foreground mt-2">Accédez à votre dossier médical et gérez vos rendez-vous</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="pb-3">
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
            <CardTitle>Mes Rendez-vous</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {appointments.length > 0 ? appointments.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-primary/5 hover:border-primary/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{apt.doctor_name || "Médecin"}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(apt.date).toLocaleDateString()} à {apt.start_time.substring(0, 5)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    apt.status === 'confirmed' ? 'default' :
                      apt.status === 'pending' ? 'outline' :
                        apt.status === 'completed' ? 'secondary' : 'destructive'
                  } className="capitalize py-0 h-5">
                    {apt.status === 'pending' ? 'En attente' : apt.status === 'confirmed' ? 'Confirmé' : apt.status === 'completed' ? 'Terminé' : apt.status}
                  </Badge>
                </div>
              )) : (
                <div className="text-center py-6 text-muted-foreground">
                  <p className="text-sm">Aucun rendez-vous prévu</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Traitements en cours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {prescriptions.flatMap(p => p.items || []).length > 0 ? (
                prescriptions.flatMap(p => p.items || []).slice(0, 4).map((item, idx) => (
                  <div key={idx} className="p-3 bg-muted/30 rounded-lg border border-primary/5">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-semibold text-sm text-primary">{item.medication_name || item.name}</p>
                      <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">{item.dosage}</span>
                    </div>
                    <p className="text-xs text-muted-foreground italic">
                      {item.instructions} • {item.duration}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <p className="text-sm">Aucun traitement en cours</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
