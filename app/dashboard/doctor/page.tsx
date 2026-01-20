"use client"

import { useState, useEffect } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, Stethoscope, Pill, Activity, Plus, Keyboard } from "lucide-react"
import api from "@/lib/api"
import { appointmentService } from "@/services/appointment.service"
import { consultationService } from "@/services/consultation.service"
import { prescriptionService } from "@/services/prescription.service"
import type { Appointment, Consultation, Prescription } from "@/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ConsultationForm } from "@/components/consultations/ConsultationForm"
import { PrescriptionForm } from "@/components/prescriptions/PrescriptionForm"
import { Kbd } from "@/components/ui/kbd"

export default function DoctorDashboardPage() {
  const { user } = useCurrentUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [openConsultation, setOpenConsultation] = useState(false)
  const [openPrescription, setOpenPrescription] = useState(false)
  const [selectedAptId, setSelectedAptId] = useState<string | null>(null)
  const [selectedAptType, setSelectedAptType] = useState<"consultation" | "prescription" | null>(null)
  const [stats, setStats] = useState([
    {
      title: "Mes Patients",
      icon: Users,
      value: "Chargement...",
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Rendez-vous du jour",
      icon: Calendar,
      value: "Chargement...",
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Consultations en attente",
      icon: Stethoscope,
      value: "Chargement...",
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Ordonnances délivrées",
      icon: Pill,
      value: "Chargement...",
      color: "bg-orange-500/10 text-orange-600",
    },
  ])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [statsRes, aptsRes, consultationsRes, prescriptionsRes] = await Promise.all([
        api.get('/api/auth/stats/'),
        appointmentService.getAppointments(),
        consultationService.getConsultations(),
        prescriptionService.getPrescriptions()
      ])

      const statsData = statsRes.data
      setStats(statsData.map((item: any) => {
        let icon = Activity
        let label = item.label
        if (item.label.includes('Appointments')) { icon = Calendar; label = "Rendez-vous"; }
        else if (item.label.includes('Patients')) { icon = Users; label = "Patients"; }
        else if (item.label.includes('Consul') || item.label.includes('Pending')) { icon = Stethoscope; label = "Attentes"; }
        else if (item.label.includes('Prescription')) { icon = Pill; label = "Ordonnances"; }

        return {
          title: label,
          icon: icon,
          value: item.value?.toString() || "0",
          color: item.color.replace('text-', '') === item.color ? 'bg-primary/10 text-primary' : item.color.replace('text-', 'bg-') + '/10 ' + item.color,
        }
      }))

      // Filter for today's appointments
      const today = new Date().toISOString().split('T')[0]
      const todayApts = aptsRes.filter((apt: Appointment) => apt.date === today)
      setAppointments(todayApts)

      // Process recent activity
      const activities = [
        ...consultationsRes.map((c: Consultation) => ({
          id: `c-${c.id}`,
          text: `Consultation terminée pour ${c.patient_name || 'un patient'}`,
          date: new Date(c.created_at || new Date())
        })),
        ...prescriptionsRes.map((p: Prescription) => ({
          id: `p-${p.id}`,
          text: `Ordonnance prescrite à ${p.patient_name || 'un patient'}`,
          date: new Date(p.created_at || new Date())
        }))
      ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5)

      setRecentActivity(activities)
    } catch (error) {
      console.error('Failed to fetch doctor dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bienvenue, Dr. {user?.last_name} !</h1>
          <p className="text-muted-foreground mt-2">Gérez vos patients et vos rendez-vous</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={openConsultation} onOpenChange={setOpenConsultation}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Nouvelle Consultation
                <Kbd className="ml-2">C</Kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Nouvelle Consultation</DialogTitle>
              </DialogHeader>
              <ConsultationForm
                doctorId={user?.id || ""}
                onSuccess={() => {
                  setOpenConsultation(false)
                  fetchDashboardData()
                }}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={openPrescription} onOpenChange={setOpenPrescription}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2 text-primary border-primary hover:bg-primary/5">
                <Plus className="h-4 w-4" />
                Nouvelle Ordonnance
                <Kbd className="ml-2">O</Kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Nouvelle Ordonnance</DialogTitle>
              </DialogHeader>
              <PrescriptionForm
                doctorId={user?.id || ""}
                onSuccess={() => {
                  setOpenPrescription(false)
                  fetchDashboardData()
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Carte des raccourcis clavier - Affichage uniquement via Kbd */}
      <Card className="border-dashed">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Keyboard className="h-4 w-4" />
            Raccourcis clavier (Fonctionnent partout dans le dashboard)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Kbd>C</Kbd>
              <span className="text-muted-foreground">Nouvelle Consultation</span>
            </div>
            <div className="flex items-center gap-2">
              <Kbd>O</Kbd>
              <span className="text-muted-foreground">Nouvelle Ordonnance</span>
            </div>
          </div>
        </CardContent>
      </Card>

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
            <CardTitle>Emploi du temps du jour</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Chargement de l'emploi du temps...</p>
              ) : appointments.length > 0 ? (
                appointments.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-3 bg-muted rounded border border-transparent hover:border-primary/20 transition-all">
                    <div className="space-y-1">
                      <p className="font-medium">{apt.patient_name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        {apt.start_time} - {apt.reason}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="h-8 gap-1">
                            <Stethoscope className="h-3.5 w-3.5" />
                            Consultation
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Consultation pour {apt.patient_name}</DialogTitle>
                          </DialogHeader>
                          <ConsultationForm
                            appointmentId={apt.id}
                            patientId={apt.patient.toString()}
                            doctorId={user?.id || ""}
                            onSuccess={() => fetchDashboardData()}
                          />
                        </DialogContent>
                      </Dialog>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="h-8 gap-1">
                            <Pill className="h-3.5 w-3.5" />
                            Ordonnance
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Ordonnance pour {apt.patient_name}</DialogTitle>
                          </DialogHeader>
                          <PrescriptionForm
                            patientId={apt.patient.toString()}
                            doctorId={user?.id || ""}
                            onSuccess={() => fetchDashboardData()}
                          />
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">Aucun rendez-vous pour aujourd'hui</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activité Récente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Chargement de l'activité...</p>
              ) : recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-2 text-sm border-b border-muted pb-2 last:border-0 last:pb-0">
                    <span className="text-primary mt-1">•</span>
                    <div>
                      <p className="font-medium text-foreground">{activity.text}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.date.toLocaleString("fr-FR", { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">Aucune activité récente</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
