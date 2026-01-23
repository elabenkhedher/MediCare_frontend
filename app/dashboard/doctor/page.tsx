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
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ConsultationForm } from "@/components/consultations/ConsultationForm"
import { PrescriptionForm } from "@/components/prescriptions/PrescriptionForm"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Kbd } from "@/components/ui/kbd"

import { PrescriptionActions } from "@/components/prescriptions/PrescriptionActions"

export default function DoctorDashboardPage() {
  const { user } = useCurrentUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [openConsultation, setOpenConsultation] = useState(false)
  const [openPrescription, setOpenPrescription] = useState(false)
  const [selectedViewPrescription, setSelectedViewPrescription] = useState<Prescription | null>(null)
  const [isEditingPrescription, setIsEditingPrescription] = useState(false)
  const [selectedAptId, setSelectedAptId] = useState<string | null>(null)
  const [selectedAptType, setSelectedAptType] = useState<"consultation" | "prescription" | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA')) // YYYY-MM-DD local
  const [statsPeriod, setStatsPeriod] = useState("daily")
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
        api.get(`/api/auth/stats/?period=${statsPeriod}`),
        appointmentService.getAppointments(),
        consultationService.getConsultations(),
        prescriptionService.getPrescriptions()
      ])

      const statsData = statsRes.data
      setStats(statsData.map((item: any) => {
        let icon = Activity
        let label = item.label
        let color = "bg-primary/10 text-primary"

        if (item.label.includes('Patient')) {
          icon = Users
          label = statsPeriod === 'daily' ? "Mes Patients (Aujourd'hui)" : statsPeriod === 'weekly' ? "Mes Patients (Semaine)" : "Mes Patients (Mois)"
          color = "bg-blue-500/10 text-blue-600"
        } else if (item.label.includes('Appointment')) {
          icon = Calendar
          label = statsPeriod === 'daily' ? "Rendez-vous du jour" : statsPeriod === 'weekly' ? "Rendez-vous (Semaine)" : "Rendez-vous (Mois)"
          color = "bg-green-500/10 text-green-600"
        } else if (item.label.includes('Consult')) {
          icon = Stethoscope
          label = "Consultations en attente"
          color = "bg-purple-500/10 text-purple-600"
        } else if (item.label.includes('Prescription')) {
          icon = Pill
          label = statsPeriod === 'daily' ? "Ordonnances (Aujourd'hui)" : statsPeriod === 'weekly' ? "Ordonnances (Semaine)" : "Ordonnances (Mois)"
          color = "bg-orange-500/10 text-orange-600"
        }

        return {
          title: label,
          icon: icon,
          value: item.value?.toString() || "0",
          color: color,
        }
      }))

      // Filter by selected date
      const todayApts = aptsRes.filter((apt: Appointment) => apt.date === selectedDate)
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
  }, [selectedDate, statsPeriod])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bienvenue, Dr. {user?.last_name}</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-muted-foreground">Gérez vos patients et vos rendez-vous</p>
            <Select value={statsPeriod} onValueChange={setStatsPeriod}>
              <SelectTrigger className="w-[150px] h-8 text-xs">
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Aujourd'hui</SelectItem>
                <SelectItem value="weekly">Cette semaine</SelectItem>
                <SelectItem value="monthly">Ce mois</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
                onSuccess={(p) => {
                  setOpenPrescription(false)
                  fetchDashboardData()
                  setSelectedViewPrescription(p)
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
              <CardHeader className="pb-5">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  {stat.title}
                  <Icon className={`h-5 w-5 ${stat.color}`} />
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
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Emploi du temps</CardTitle>
            <Input
              type="date"
              className="w-40 h-8"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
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
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Activity className="h-3 w-3" />
                          {apt.start_time} - {apt.reason}
                        </p>
                        <Badge variant={apt.status === 'completed' ? 'default' : 'secondary'} className="text-[10px] px-1 h-4">
                          {apt.status === 'completed' ? 'Terminé' : apt.status}
                        </Badge>
                      </div>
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

                      <Dialog key={`apt-p-${apt.id}`}>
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
                            onSuccess={(p) => {
                              // Trigger state update and close this dialog by proxy or let the other open
                              fetchDashboardData()
                              setSelectedViewPrescription(p)
                              // Note: We close the parent dialog by updating the view
                            }}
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
                  <div key={activity.id} className="flex items-start justify-between gap-2 text-sm border-b border-muted pb-2 last:border-0 last:pb-0 group">
                    <div className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <div>
                        <p className="font-medium text-foreground">{activity.text}</p>
                        <p className="text-xs text-muted-foreground">
                          {activity.date.toLocaleString("fr-FR", { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </div>
                    {activity.id.startsWith('p-') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs bg-primary/5 hover:bg-primary/10 text-primary transition-all"
                        onClick={async () => {
                          const id = activity.id.replace('p-', '')
                          const p = await prescriptionService.getPrescription(id)
                          setSelectedViewPrescription(p)
                        }}
                      >
                        Voir/Imprimer
                      </Button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">Aucune activité récente</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedViewPrescription} onOpenChange={(open) => {
        if (!open) {
          setSelectedViewPrescription(null)
          setIsEditingPrescription(false)
        }
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditingPrescription ? `Modifier l'ordonnance #${selectedViewPrescription?.id}` : `Ordonnance #${selectedViewPrescription?.id}`}
            </DialogTitle>
          </DialogHeader>
          {selectedViewPrescription && (
            isEditingPrescription ? (
              <PrescriptionForm
                doctorId={user?.id || ""}
                initialData={selectedViewPrescription}
                onSuccess={(updated) => {
                  setIsEditingPrescription(false)
                  setSelectedViewPrescription(updated)
                  fetchDashboardData()
                }}
              />
            ) : (
              <PrescriptionActions
                prescription={selectedViewPrescription}
                doctor={user}
                patientName={selectedViewPrescription.patient_name || "Patient"}
                onEdit={() => setIsEditingPrescription(true)}
              />
            )
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
