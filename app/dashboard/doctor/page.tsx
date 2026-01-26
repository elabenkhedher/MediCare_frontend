"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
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
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Kbd } from "@/components/ui/kbd"

import { PrescriptionActions } from "@/components/prescriptions/PrescriptionActions"
import { DelayDialog } from "@/components/doctor/DelayDialog"

export default function DoctorDashboardPage() {
  const { user } = useCurrentUser()
  const router = useRouter()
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
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Bienvenue, <span className="text-primary">Dr. {user?.last_name}</span>
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-muted-foreground font-medium italic">Gérez vos patients et vos rendez-vous avec précision.</p>
            <div className="flex items-center gap-2 bg-card/50 backdrop-blur-md px-3 py-1.5 rounded-xl border border-border/50">
              <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Période</Label>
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
        <div className="flex flex-wrap gap-3">
          <Dialog open={openConsultation} onOpenChange={setOpenConsultation}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3">
                <Plus className="h-5 w-5" />
                <span className="font-bold">Nouvelle Consultation</span>
                <Kbd className="bg-white/20 text-white border-none text-[10px]">C</Kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl glass border-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Nouvelle Consultation</DialogTitle>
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
              <Button variant="outline" className="h-12 px-6 rounded-2xl border-primary/20 text-primary hover:bg-primary/5 transition-all hover:scale-105 active:scale-95 gap-3">
                <Plus className="h-5 w-5" />
                <span className="font-bold">Nouvelle Ordonnance</span>
                <Kbd className="bg-primary/10 border-none text-[10px]">O</Kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto glass border-none shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Nouvelle Ordonnance</DialogTitle>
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

          <DelayDialog onSuccess={() => fetchDashboardData()} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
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
                <CardTitle className="text-[10px] uppercase font-bold tracking-widest flex items-center justify-between opacity-80">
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

        <Card className="glass border-none shadow-2xl rounded-[2.5rem] overflow-hidden group">
          <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-8">
            <CardTitle className="text-xl font-black flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Activity className="h-5 w-5" />
              </div>
              Chronologie des Consultations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            <div className="space-y-6">
              {loading ? (
                <div className="flex flex-col items-center py-12 gap-4">
                  <div className="h-8 w-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                  <p className="text-xs font-bold text-primary animate-pulse uppercase tracking-widest">Synchronisation...</p>
                </div>
              ) : recentActivity.length > 0 ? (
                recentActivity.map((activity, idx) => (
                  <div key={activity.id} className="relative pl-8 group/item">
                    {/* Vertical Line */}
                    {idx !== recentActivity.length - 1 && (
                      <div className="absolute left-[11px] top-6 w-[2px] h-full bg-gradient-to-b from-primary/30 to-transparent" />
                    )}

                    {/* Stylized Bullet */}
                    <div className="absolute left-0 top-1.5 h-6 w-6 rounded-full border-2 border-primary bg-white flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover/item:scale-110">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="font-black text-sm text-foreground group-hover/item:text-primary transition-colors leading-tight tracking-tight">
                          {activity.text}
                        </p>
                        <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest italic">
                          {activity.date.toLocaleString("fr-FR", { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                        </p>
                      </div>

                      {activity.id.startsWith('p-') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-9 px-4 rounded-xl bg-primary/5 hover:bg-primary hover:text-white text-primary transition-all font-black text-[9px] uppercase tracking-widest shadow-sm"
                          onClick={() => {
                            const id = activity.id.replace('p-', '')
                            router.push(`/prescriptions/${id}`)
                          }}
                        >
                          <Pill className="h-3 w-3 mr-2" />
                          voir
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-5" />
                  <p className="font-bold italic text-sm">Aucune activité clinique détectée récemment.</p>
                </div>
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
              {isEditingPrescription ? `Modifier l'ordonnance - ${selectedViewPrescription?.patient_name}` : `Ordonnance - ${selectedViewPrescription?.patient_name}`}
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
