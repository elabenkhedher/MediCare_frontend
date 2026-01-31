"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Plus, Sparkles, Calendar, Stethoscope, Archive, Search, LayoutGrid, List } from "lucide-react"
import { cn } from "@/lib/utils"
import { appointmentService } from "@/services/appointment.service"
import { SmartSlotSuggestions } from "@/components/appointments/SmartSlotSuggestions"
import api from "@/lib/api"
import type { Appointment } from "@/types"
import { useToast } from "@/components/ui/use-toast"
import { AppointmentCalendar } from "@/components/appointments/AppointmentCalendar"

export default function AppointmentsPage() {
  const router = useRouter()
  const { user } = useCurrentUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table')

  // Vérifier si l'utilisateur peut ajouter des rendez-vous (secrétaire ou admin uniquement)
  const canAddAppointment = user?.role === 'secretary' || user?.role === 'admin'

  // State for add appointment modal
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false)
  const [doctors, setDoctors] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [newAppointment, setNewAppointment] = useState({
    patient: "", doctor: "", date: "", start_time: "", end_time: ""
  })
  const { toast } = useToast()

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const data = await appointmentService.getAppointments()
      setAppointments(data)
    } catch {
      setError("Erreur lors du chargement des rendez-vous")
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const usersRes = await api.get('/api/auth/users/')
      const data = usersRes.data
      const allUsers = Array.isArray(data) ? data : (data.results || [])
      setDoctors(allUsers.filter((u: any) => u.role === 'doctor'))
      setPatients(allUsers.filter((u: any) => u.role === 'patient'))
    } catch (error) {
      console.error("Error fetching users:", error)
    }
  }

  useEffect(() => {
    fetchAppointments()
    fetchUsers()
  }, [])

  const handleCreateAppointment = async () => {
    // Validation côté client
    if (!newAppointment.patient) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez sélectionner un patient",
      })
      return
    }
    if (!newAppointment.doctor) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez sélectionner un médecin",
      })
      return
    }
    if (!newAppointment.date) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez sélectionner une date",
      })
      return
    }
    if (!newAppointment.start_time) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez sélectionner une heure de début",
      })
      return
    }

    try {
      // Calculate end time (30 mins duration) if not provided
      let endTime = newAppointment.end_time
      if (!endTime && newAppointment.start_time) {
        const [hours, minutes] = newAppointment.start_time.split(':').map(Number)
        const date = new Date()
        date.setHours(hours, minutes + 30)
        endTime = date.toTimeString().slice(0, 5)
      }

      await api.post('/api/appointments/', {
        ...newAppointment,
        end_time: endTime || "10:30"
      })
      setIsAddAppointmentOpen(false)
      setNewAppointment({ patient: "", doctor: "", date: "", start_time: "", end_time: "" })
      fetchAppointments()
      toast({
        title: "Succès",
        description: "Rendez-vous programmé avec succès !",
      })
    } catch (e: any) {
      console.error(e)
      let errorMsg = "Erreur lors de la création du rendez-vous"

      if (e.response?.data) {
        const data = e.response.data
        const errors = data.errors || data

        if (errors.non_field_errors && JSON.stringify(errors.non_field_errors).includes("unique set")) {
          errorMsg = "Ce créneau est déjà réservé pour ce médecin. Veuillez choisir un autre horaire."
        } else if (typeof errors === 'string') {
          errorMsg = errors
        } else {
          errorMsg = Object.entries(errors)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('\n')
        }
      }

      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMsg,
      })
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <p className="font-bold text-primary animate-pulse">Chargement des agendas...</p>
      </div>
    </div>
  )
  if (error) return (
    <Card className="border-rose-200 bg-rose-50/50 backdrop-blur-sm">
      <CardContent className="py-6 text-center text-rose-700 font-bold">{error}</CardContent>
    </Card>
  )

  return (
    <div className="space-y-10 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Gestion des <span className="text-primary">Rendez-vous</span>
          </h1>
          <p className="text-muted-foreground font-medium italic mt-2">Plannification et suivi des consultations cliniques en temps-réel.</p>
        </div>

        <div className="flex items-center gap-6">
          {/* View Toggle */}
          <div className="flex items-center bg-muted/40 p-1.5 rounded-2xl border border-border/50 shadow-inner">
            <Button
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('table')}
              className={cn(
                "h-10 px-4 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest transition-all",
                viewMode === 'table' ? "shadow-lg shadow-primary/20" : "hover:bg-background"
              )}
            >
              <List className="h-4 w-4" />
              Liste
            </Button>
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('calendar')}
              className={cn(
                "h-10 px-4 rounded-xl gap-2 font-black text-[10px] uppercase tracking-widest transition-all",
                viewMode === 'calendar' ? "shadow-lg shadow-primary/20" : "hover:bg-background"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
              Calendrier
            </Button>
          </div>

          {/* Bouton Nouveau Rendez-vous visible uniquement pour secrétaire et admin */}
          {canAddAppointment && (
            <Dialog open={isAddAppointmentOpen} onOpenChange={setIsAddAppointmentOpen}>
              <DialogTrigger asChild>
                <Button className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest">
                  <Plus className="h-5 w-5" />
                  Nouveau RDV
                </Button>
              </DialogTrigger>
              <DialogContent className="glass border-none shadow-2xl rounded-[2.5rem] p-0 overflow-hidden max-w-lg">
                <div className="bg-gradient-to-br from-primary/10 to-transparent p-8 pb-4">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Planifier une Intervention</DialogTitle>
                  </DialogHeader>
                </div>
                <div className="p-8 space-y-6">
                  <div className="space-y-1.5 ml-1">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Patient bénéficiaire</Label>
                    <Select onValueChange={v => setNewAppointment({ ...newAppointment, patient: v })}>
                      <SelectTrigger className="h-12 rounded-xl bg-white/50 border-border/50 shadow-inner">
                        <SelectValue placeholder="Sélectionner le patient" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-none shadow-2xl">
                        {patients.filter((p: any) => p.patient_id).map((p: any) => (
                          <SelectItem key={p.id} value={p.patient_id.toString()} className="rounded-lg">
                            {p.first_name} {p.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 ml-1">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Spécialiste assigné</Label>
                    <Select onValueChange={v => setNewAppointment({ ...newAppointment, doctor: v })}>
                      <SelectTrigger className="h-12 rounded-xl bg-white/50 border-border/50 shadow-inner">
                        <SelectValue placeholder="Sélectionner le médecin" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-none shadow-2xl">
                        {doctors.map((d: any) => (
                          <SelectItem key={d.id} value={d.id.toString()} className="rounded-lg">
                            Dr. {d.first_name} {d.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {newAppointment.doctor && (
                    <div className="bg-primary/5 p-5 rounded-2xl border border-primary/10 shadow-inner animate-in">
                      <SmartSlotSuggestions
                        doctorId={parseInt(newAppointment.doctor)}
                        onSelect={(date: string, time: string) => setNewAppointment({ ...newAppointment, date, start_time: time })}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1.5 ml-1">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Date de consultation</Label>
                      <Input
                        type="date"
                        value={newAppointment.date}
                        onChange={e => setNewAppointment({ ...newAppointment, date: e.target.value })}
                        className="rounded-xl h-12 bg-white/50 border-border/50 shadow-inner font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 ml-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Démarrage</Label>
                        <Input
                          type="time"
                          value={newAppointment.start_time}
                          onChange={e => setNewAppointment({ ...newAppointment, start_time: e.target.value })}
                          className="rounded-xl h-12 bg-white/50 border-border/50 shadow-inner font-bold text-center"
                        />
                      </div>
                      <div className="space-y-1.5 ml-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Fin prévue</Label>
                        <Input
                          type="time"
                          value={newAppointment.end_time}
                          onChange={e => setNewAppointment({ ...newAppointment, end_time: e.target.value })}
                          className="rounded-xl h-12 bg-white/50 border-border/50 shadow-inner font-bold text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-8 pt-0">
                  <Button onClick={handleCreateAppointment} className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95">Confirmer la Planification</Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <AppointmentCalendar
            appointments={appointments}
            onSelectAppointment={(id) => router.push(`/dashboard/appointments/${id}`)}
          />
        </div>
      ) : (
        <Card className="glass border-none shadow-2xl animate-in delay-200 overflow-hidden rounded-[2.5rem]">
          <CardHeader className="pb-6 border-b border-border/10">
            <CardTitle className="flex items-center gap-4 text-2xl font-black">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Calendar className="h-6 w-6" />
              </div>
              Agenda Centralisé
              <Badge className="bg-primary/10 text-primary border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
                {appointments.length} Sessions
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent border-border/50">
                    <TableHead className="pl-8 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Chronologie</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Patient & Spécialiste</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70 w-[240px]">Motif de visite</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Statut</TableHead>
                    <TableHead className="text-right pr-8 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.length > 0 ? appointments.map((apt, index) => (
                    <TableRow key={apt.id} className="group border-border/40 hover:bg-primary/5 transition-all">
                      <TableCell className="pl-8 py-6">
                        <div className="flex flex-col gap-0.5">
                          <div className="font-black text-sm text-foreground tabular-nums">
                            {new Date(apt.date).toLocaleDateString("fr-FR", { day: '2-digit', month: 'short', year: 'numeric' })}
                          </div>
                          <div className="text-[10px] font-black text-primary uppercase tracking-widest opacity-60 tabular-nums">
                            {apt.start_time} — {apt.end_time || '10:30'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="font-black text-foreground text-sm group-hover:text-primary transition-colors">{apt.patient_name || "Anonyme"}</div>
                          <div className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-tighter flex items-center gap-1.5 italic">
                            <Stethoscope className="h-3 w-3 text-primary/50" />
                            Dr. {apt.doctor_name || "N/A"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-bold text-muted-foreground/80 italic leading-relaxed line-clamp-2 max-w-[220px]">
                          {apt.reason || "Consultation de routine / Suivi"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            "px-2.5 h-6 text-[9px] uppercase font-black tracking-widest rounded-xl border-none shadow-sm",
                            apt.status === "confirmed" ? "bg-emerald-100 text-emerald-700" :
                              apt.status === "pending" ? "bg-amber-100 text-amber-700" :
                                apt.status === "completed" ? "bg-blue-100 text-blue-700" :
                                  apt.status === "missed" ? "bg-purple-100 text-purple-700" :
                                    apt.status === "cancelled" ? "bg-rose-100 text-rose-700" : "bg-muted text-muted-foreground"
                          )}
                        >
                          {apt.status === 'confirmed' ? 'Confirmé' :
                            apt.status === 'pending' ? 'En attente' :
                              apt.status === 'completed' ? 'Terminé' :
                                apt.status === 'missed' ? 'Non honoré' :
                                  apt.status === 'cancelled' ? 'Annulé' : apt.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-xl shadow-transparent hover:shadow-primary/20 active:scale-90"
                          onClick={() => router.push(`/dashboard/appointments/${apt.id}`)}
                        >
                          <Eye className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-32 text-muted-foreground italic font-medium border-2 border-dashed border-border/20 rounded-b-[2.5rem]">
                        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-5" />
                        Aucune activité programmée pour le moment.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

