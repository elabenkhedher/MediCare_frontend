"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, Plus } from "lucide-react"
import { appointmentService } from "@/services/appointment.service"
import api from "@/lib/api"
import type { Appointment } from "@/types"
import { useToast } from "@/components/ui/use-toast"

export default function AppointmentsPage() {
  const router = useRouter()
  const { user } = useCurrentUser()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

  if (loading) return <div>Chargement...</div>
  if (error) return <div className="text-destructive">{error}</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Rendez-vous</h1>
        {/* Bouton Nouveau Rendez-vous visible uniquement pour secrétaire et admin */}
        {canAddAppointment && (
          <Dialog open={isAddAppointmentOpen} onOpenChange={setIsAddAppointmentOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nouveau Rendez-vous
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Programmer un rendez-vous</DialogTitle></DialogHeader>
              <div className="grid gap-4 py-4">
                <Select onValueChange={v => setNewAppointment({ ...newAppointment, patient: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner le patient" /></SelectTrigger>
                  <SelectContent>
                    {patients.filter((p: any) => p.patient_id).map((p: any) => (
                      <SelectItem key={p.id} value={p.patient_id.toString()}>
                        {p.first_name} {p.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select onValueChange={v => setNewAppointment({ ...newAppointment, doctor: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner le médecin" /></SelectTrigger>
                  <SelectContent>
                    {doctors.map((d: any) => (
                      <SelectItem key={d.id} value={d.id.toString()}>
                        {d.first_name} {d.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="date"
                  value={newAppointment.date}
                  onChange={e => setNewAppointment({ ...newAppointment, date: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="time"
                    placeholder="Début"
                    value={newAppointment.start_time}
                    onChange={e => setNewAppointment({ ...newAppointment, start_time: e.target.value })}
                  />
                  <Input
                    type="time"
                    placeholder="Fin (optionnel)"
                    value={newAppointment.end_time}
                    onChange={e => setNewAppointment({ ...newAppointment, end_time: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter><Button onClick={handleCreateAppointment}>Programmer</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des Rendez-vous</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Médecin</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length > 0 ? appointments.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell>{new Date(apt.date).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{apt.start_time}</TableCell>
                    <TableCell>{apt.patient_name || "N/A"}</TableCell>
                    <TableCell>{apt.doctor_name || "N/A"}</TableCell>
                    <TableCell>{apt.reason}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          apt.status === "completed" || apt.status === "confirmed"
                            ? "default"
                            : apt.status === "cancelled"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {apt.status === 'confirmed' ? 'Confirmé' :
                          apt.status === 'pending' ? 'En attente' :
                            apt.status === 'completed' ? 'Terminé' :
                              apt.status === 'cancelled' ? 'Annulé' : apt.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/dashboard/appointments/${apt.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Détail
                      </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4 text-muted-foreground">
                      Aucun rendez-vous trouvé
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

