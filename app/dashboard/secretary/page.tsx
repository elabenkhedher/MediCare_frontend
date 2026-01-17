"use client"

import { useState, useEffect } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, ClipboardList, Phone, Check, X, Trash2, Clock } from "lucide-react"
import api from "@/lib/api"

interface Appointment {
  id: string
  patient_name: string
  doctor_name: string
  appointment_date: string
  appointment_time: string
  status: string
}

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserPlus, Plus } from "lucide-react"

export default function SecretaryDashboardPage() {
  const { user } = useCurrentUser()
  const [stats, setStats] = useState([
    {
      title: "Total Patients",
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
      title: "Tâches en attente",
      icon: ClipboardList,
      value: "Chargement...",
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Appels traités",
      icon: Phone,
      value: "Chargement...",
      color: "bg-orange-500/10 text-orange-600",
    },
  ])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [tasks, setTasks] = useState<string[]>([])

  // State for forms
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false)
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false)
  const [doctors, setDoctors] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])

  const [newPatient, setNewPatient] = useState({
    first_name: "", last_name: "", email: "", phone: "", password: "", password2: ""
  })
  const [newAppointment, setNewAppointment] = useState({
    patient: "", doctor: "", date: "", start_time: "", end_time: ""
  })

  // State for appointment management
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.patch(`/api/appointments/${id}/`, { status })
      fetchData()
    } catch (e) {
      console.error(e)
      alert("Erreur lors de la mise à jour du statut")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce rendez-vous ?")) return
    try {
      await api.delete(`/api/appointments/${id}/`)
      fetchData()
    } catch (e) {
      console.error(e)
      alert("Erreur lors de la suppression")
    }
  }

  const handleReschedule = async () => {
    try {
      let endTime = selectedAppointment.end_time
      if (selectedAppointment.start_time) {
        const [hours, minutes] = selectedAppointment.start_time.split(':').map(Number)
        const date = new Date()
        date.setHours(hours, minutes + 30)
        endTime = date.toTimeString().slice(0, 5)
      }

      await api.patch(`/api/appointments/${selectedAppointment.id}/`, {
        date: selectedAppointment.date,
        start_time: selectedAppointment.start_time,
        end_time: endTime
      })
      setIsRescheduleOpen(false)
      fetchData()
      alert("Rendez-vous déplacé avec succès !")
    } catch (e) {
      console.error(e)
      alert("Erreur lors de la modification de l'horaire")
    }
  }

  const openReschedule = (appt: any) => {
    setSelectedAppointment({
      id: appt.id,
      date: appt.date,
      start_time: appt.start_time,
      end_time: appt.end_time
    })
    setIsRescheduleOpen(true)
  }


  const fetchData = async () => {
    try {
      const statsRes = await api.get('/api/auth/stats/')
      setStats(statsRes.data.map((item: any) => {
        let icon = Users
        let label = item.label
        if (item.label.includes('Appointments')) { icon = Calendar; label = "Rendez-vous"; }
        else if (item.label.includes('Task')) { icon = ClipboardList; label = "Tâches"; }
        else if (item.label.includes('Call')) { icon = Phone; label = "Appels"; }
        else if (item.label.includes('Patient')) { icon = Users; label = "Patients"; }

        return {
          title: label, icon, value: item.value?.toString() || "0",
          color: item.color.replace('text-', '') === item.color ? 'bg-primary/10 text-primary' : item.color.replace('text-', 'bg-') + '/10 ' + item.color,
        }
      }))

      // Fetch appointments (handle pagination if present)
      const apptRes = await api.get('/api/appointments/')
      const apptData = Array.isArray(apptRes.data) ? apptRes.data : (apptRes.data.results || [])
      setAppointments(apptData)

      // Fetch users for dropdowns
      const usersRes = await api.get('/api/auth/users/')
      const allUsers = usersRes.data
      setDoctors(allUsers.filter((u: any) => u.role === 'doctor'))
      setPatients(allUsers.filter((u: any) => u.role === 'patient'))

    } catch (error) {
      console.error("Fetch error", error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreatePatient = async () => {
    try {
      await api.post('/api/auth/signup/', { ...newPatient, username: newPatient.email, role: 'patient' })
      setIsAddPatientOpen(false)
      fetchData() // Refresh
      alert("Patient créé avec succès !")
    } catch (e) {
      console.error(e)
      alert("Erreur lors de la création du patient")
    }
  }

  const handleCreateAppointment = async () => {
    try {
      // Calculate end time (30 mins duration) if not provided
      let endTime = newAppointment.end_time
      if (!endTime && newAppointment.start_time) {
        const [hours, minutes] = newAppointment.start_time.split(':').map(Number)
        const date = new Date()
        date.setHours(hours, minutes + 30) // Add 30 minutes
        endTime = date.toTimeString().slice(0, 5)
      }

      await api.post('/api/appointments/', {
        ...newAppointment,
        end_time: endTime || "10:30" // Fallback only if calculation failed
      })
      setIsAddAppointmentOpen(false)
      fetchData()
      alert("Rendez-vous programmé avec succès !")
    } catch (e: any) {
      console.error(e)
      let errorMsg = "Erreur lors de la création du rendez-vous"

      if (e.response?.data) {
        const data = e.response.data
        const errors = data.errors || data

        if (errors.non_field_errors && JSON.stringify(errors.non_field_errors).includes("unique set")) {
          errorMsg = "Ce créneau est déjà réservé pour ce médecin. Veuillez choisir un autre horaire."
        } else {
          errorMsg = typeof errors === 'string' ? errors : JSON.stringify(errors)
        }
      }

      alert(errorMsg)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Bienvenue, {user?.first_name} !</h1>
          <p className="text-muted-foreground mt-2">Gérez les opérations de la clinique et la coordination des patients</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
            <DialogTrigger asChild>
              <Button><UserPlus className="mr-2 h-4 w-4" /> Ajouter Patient</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Enregistrer un nouveau patient</DialogTitle></DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Prénom" value={newPatient.first_name} onChange={e => setNewPatient({ ...newPatient, first_name: e.target.value })} />
                  <Input placeholder="Nom" value={newPatient.last_name} onChange={e => setNewPatient({ ...newPatient, last_name: e.target.value })} />
                </div>
                <Input placeholder="Email" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} />
                <Input placeholder="Téléphone" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} />
                <Input type="password" placeholder="Mot de passe" value={newPatient.password} onChange={e => setNewPatient({ ...newPatient, password: e.target.value })} />
                <Input type="password" placeholder="Confirmer le mot de passe" value={newPatient.password2} onChange={e => setNewPatient({ ...newPatient, password2: e.target.value })} />
              </div>
              <DialogFooter><Button onClick={handleCreatePatient}>Créer le patient</Button></DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddAppointmentOpen} onOpenChange={setIsAddAppointmentOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary"><Plus className="mr-2 h-4 w-4" /> Nouveau Rendez-vous</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Programmer un rendez-vous</DialogTitle></DialogHeader>
              <div className="grid gap-4 py-4">
                <Select onValueChange={v => setNewAppointment({ ...newAppointment, patient: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner le patient" /></SelectTrigger>
                  <SelectContent>
                    {patients.filter((p: any) => p.patient_id).map((p: any) => <SelectItem key={p.id} value={p.patient_id.toString()}>{p.first_name} {p.last_name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select onValueChange={v => setNewAppointment({ ...newAppointment, doctor: v })}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner le médecin" /></SelectTrigger>
                  <SelectContent>
                    {doctors.map((d: any) => <SelectItem key={d.id} value={d.id.toString()}>{d.first_name} {d.last_name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input type="date" onChange={e => setNewAppointment({ ...newAppointment, date: e.target.value })} />
                <div className="grid grid-cols-2 gap-4">
                  <Input type="time" placeholder="Début" onChange={e => setNewAppointment({ ...newAppointment, start_time: e.target.value })} />
                  <Input type="time" placeholder="Fin" onChange={e => setNewAppointment({ ...newAppointment, end_time: e.target.value })} />
                </div>
              </div>
              <DialogFooter><Button onClick={handleCreateAppointment}>Programmer</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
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
            <CardTitle>Rendez-vous du jour</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {appointments.length > 0 ? appointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 bg-muted rounded">
                  <div>
                    <p className="font-medium">{appointment.doctor_name} - {appointment.patient_name}</p>
                    <p className="text-sm text-muted-foreground">{appointment.appointment_time}</p>
                    <span className={`px-2 py-0.5 text-xs rounded mt-1 inline-block ${appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                      }`}>
                      {appointment.status === 'confirmed' ? 'Confirmé' :
                        appointment.status === 'pending' ? 'En attente' :
                          appointment.status === 'cancelled' ? 'Annulé' : appointment.status}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {appointment.status === 'pending' && (
                      <>
                        <Button variant="ghost" size="icon" onClick={() => handleStatusChange(appointment.id, 'confirmed')} title="Confirmer">
                          <Check className="h-4 w-4 text-green-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleStatusChange(appointment.id, 'cancelled')} title="Annuler">
                          <X className="h-4 w-4 text-red-600" />
                        </Button>
                      </>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => openReschedule(appointment)} title="Reprogrammer">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(appointment.id)} title="Supprimer">
                      <Trash2 className="h-4 w-4 text-gray-600" />
                    </Button>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground">Aucun rendez-vous aujourd'hui</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tâches Récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks.map((task, index) => (
                <p key={index} className="text-sm">• {task}</p>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <Dialog open={isRescheduleOpen} onOpenChange={setIsRescheduleOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Reprogrammer le rendez-vous</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            {selectedAppointment && (
              <>
                <Input type="date" value={selectedAppointment.date} onChange={e => setSelectedAppointment({ ...selectedAppointment, date: e.target.value })} />
                <div className="grid grid-cols-2 gap-4">
                  <Input type="time" value={selectedAppointment.start_time} onChange={e => setSelectedAppointment({ ...selectedAppointment, start_time: e.target.value })} />
                  <Input type="time" value={selectedAppointment.end_time} onChange={e => setSelectedAppointment({ ...selectedAppointment, end_time: e.target.value })} />
                </div>
              </>
            )}
          </div>
          <DialogFooter><Button onClick={handleReschedule}>Mettre à jour</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
