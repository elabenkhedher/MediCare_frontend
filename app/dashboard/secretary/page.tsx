"use client"

import { useState, useEffect, useCallback } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, ClipboardList, Phone, Check, X, Trash2, Clock, Keyboard, Stethoscope } from "lucide-react"
import { SmartSlotSuggestions } from "@/components/appointments/SmartSlotSuggestions"
import { AppointmentForm } from "@/components/appointments"
import api from "@/lib/api"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { notificationService, Notification } from "@/services/notification.service"

interface Appointment {
  id: string
  patient_name: string
  patient_phone?: string
  doctor_name: string
  appointment_date: string
  appointment_time: string
  status: string
}

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserPlus, User, Plus, HeartPulse } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
export default function SecretaryDashboardPage() {
  const { user } = useCurrentUser()
  const [statsPeriod, setStatsPeriod] = useState("daily")
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [tasks, setTasks] = useState<Notification[]>([])
  const [stats, setStats] = useState([
    {
      title: "Rendez-vous",
      icon: Calendar,
      value: "Chargement...",
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Total Patients",
      icon: Users,
      value: "Chargement...",
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Nouveaux Patients",
      icon: UserPlus,
      value: "Chargement...",
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Médecins",
      icon: Stethoscope,
      value: "Chargement...",
      color: "bg-orange-500/10 text-orange-600",
    },
  ])

  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false)
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false)
  const [isCallListOpen, setIsCallListOpen] = useState(false)
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false)
  const [doctors, setDoctors] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])

  const [newPatient, setNewPatient] = useState({
    username: "",
    email: "",
    password: "",
    password2: "",
    first_name: "",
    last_name: "",
    role: "patient",
    phone: "",
    language: "FR",
    origin: "",
    insurance_provider: "",
    insurance_number: "",
    copay_percentage: 0,
    consent_given: false,
    consent_type: "GENERAL",
    date_of_birth: "",
    guardian: { first_name: "", last_name: "", relationship: "", phone: "" },
    emergency_contact: { first_name: "", last_name: "", relationship: "OTHER", phone: "", priority: 1, is_active: true, can_give_consent: false, notify_emergencies: true }
  })

  const calculateAge = (dobString: string) => {
    if (!dobString) return null;
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const isMinor = calculateAge(newPatient.date_of_birth) !== null && (calculateAge(newPatient.date_of_birth) || 0) < 18;
  const [newAppointment, setNewAppointment] = useState({
    patient: "", doctor: "", date: "", start_time: "", end_time: ""
  })

  // State for appointment management
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA')) // YYYY-MM-DD local
  const [apptToDelete, setApptToDelete] = useState<string | null>(null)
  const { toast } = useToast()
  const isInputFocused = useCallback((): boolean => {
    const activeElement = document.activeElement
    if (!activeElement) return false

    const tagName = activeElement.tagName.toLowerCase()
    const inputElements = ['input', 'textarea', 'select']

    const isContentEditable = activeElement.getAttribute('contenteditable') === 'true'

    return inputElements.includes(tagName) || isContentEditable
  }, [])
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (isInputFocused()) return
    if (isAddPatientOpen || isAddAppointmentOpen || isRescheduleOpen) return
    if (event.ctrlKey || event.altKey || event.metaKey) return

    const key = event.key.toLowerCase()

    switch (key) {
      case 'p':
        event.preventDefault()
        setIsAddPatientOpen(true)
        break
      case 'r':
        event.preventDefault()
        setIsAddAppointmentOpen(true)
        break
      default:
        break
    }
  }, [isInputFocused, isAddPatientOpen, isAddAppointmentOpen, isRescheduleOpen])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleKeyDown])


  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.patch(`/api/appointments/${id}/`, { status })
      fetchData()
    } catch (e) {
      console.error(e)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Erreur lors de la mise à jour du statut",
      })
    }
  }

  const handleDelete = async (id: string) => {
    setApptToDelete(id)
  }

  const confirmDelete = async () => {
    if (!apptToDelete) return
    try {
      await api.delete(`/api/appointments/${apptToDelete}/`)
      fetchData()
      toast({
        title: "Succès",
        description: "Rendez-vous supprimé avec succès",
      })
    } catch (e) {
      console.error(e)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Erreur lors de la suppression",
      })
    } finally {
      setApptToDelete(null)
    }
  }

  const handleReschedule = async () => {
    try {
      if (!selectedAppointment.date || !selectedAppointment.start_time) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: "Veuillez renseigner la date et l'heure",
        })
        return
      }

      // Rule: Prevent rescheduling to a past date/time
      const [ny, nm, nd] = selectedAppointment.date.split("-").map(Number)
      const [nh, nmin] = selectedAppointment.start_time.split(":").map(Number)
      const newDateTime = new Date(ny, nm - 1, nd, nh, nmin)
      const now = new Date()

      if (newDateTime <= now) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: "La nouvelle date et l'heure doivent être dans le futur",
        })
        return
      }

      let endTime = selectedAppointment.end_time
      if (selectedAppointment.start_time) {
        const [hours, minutes] = selectedAppointment.start_time.split(':').map(Number)
        const date = new Date()
        date.setHours(hours, minutes + 30)
        endTime = date.toTimeString().slice(0, 5)
      }

      // Use the specialized reschedule endpoint
      await api.post(`/api/appointments/${selectedAppointment.id}/reschedule/`, {
        date: selectedAppointment.date,
        start_time: selectedAppointment.start_time,
        end_time: endTime
      })

      setIsRescheduleOpen(false)
      fetchData()
      toast({
        title: "Succès",
        description: "Rendez-vous déplacé avec succès !",
      })
    } catch (e: any) {
      console.error(e)
      const errorMsg = e.response?.data?.reschedule ||
        e.response?.data?.error ||
        "Erreur lors de la modification de l'horaire"
      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMsg,
      })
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
      const statsRes = await api.get(`/api/auth/stats/?period=${statsPeriod}`)
      setStats(statsRes.data.map((item: any) => {
        let icon = Users
        let label = item.label
        let color = "bg-primary/10 text-primary"

        if (item.label.includes('Appointment')) {
          icon = Calendar;
          label = statsPeriod === 'daily' ? "Rendez-vous du jour" : statsPeriod === 'weekly' ? "Rendez-vous (Semaine)" : "Rendez-vous (Mois)"
          color = "bg-green-500/10 text-green-600"
        }
        else if (item.label.includes('Total Patient')) {
          icon = Users;
          label = "Total Patients";
          color = "bg-blue-500/10 text-blue-600"
        }
        else if (item.label.includes('New Patient')) {
          icon = UserPlus;
          label = statsPeriod === 'daily' ? "Nouveaux Patients (Jour)" : statsPeriod === 'weekly' ? "Nouveaux Patients (Semaine)" : "Nouveaux Patients (Mois)"
          color = "bg-purple-500/10 text-purple-600"
        }
        else if (item.label.includes('Doctor')) {
          icon = Stethoscope;
          label = "Médecins";
          color = "bg-orange-500/10 text-orange-600"
        }

        return {
          title: label,
          icon,
          value: item.value?.toString() || "0",
          color: color,
        }
      }))

      // Fetch appointments (handle pagination if present)
      const apptRes = await api.get('/api/appointments/')
      const apptData = Array.isArray(apptRes.data) ? apptRes.data : (apptRes.data.results || [])
      setAppointments(apptData)

      // Fetch users for dropdowns
      const usersRes = await api.get<any>('/api/auth/users/')
      const allUsers = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data.results || [])
      setDoctors(allUsers.filter((u: any) => u.role === 'doctor'))
      setPatients(allUsers.filter((u: any) => u.role === 'patient'))

      // Fetch notifications for tasks
      const notifications = await notificationService.getNotifications()
      setTasks(notifications)

    } catch (error) {
      console.error("Fetch error", error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [statsPeriod])

  const handleCreatePatient = async () => {
    if (!newPatient.first_name || !newPatient.last_name) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez renseigner le prénom et le nom du patient",
      })
      return
    }
    if (!newPatient.email) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez renseigner l'email du patient",
      })
      return
    }
    if (!newPatient.password) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez renseigner un mot de passe",
      })
      return
    }
    if (newPatient.password !== newPatient.password2) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas",
      })
      return
    }
    if (isMinor) {
      if (!newPatient.guardian.first_name || !newPatient.guardian.last_name || !newPatient.guardian.relationship || !newPatient.guardian.phone) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: "Veuillez renseigner toutes les informations du tuteur pour un mineur",
        })
        return
      }
    }

    try {
      const signupData = {
        ...newPatient,
        date_of_birth: newPatient.date_of_birth || null,
        guardian: isMinor ? newPatient.guardian : null,
        emergency_contacts_data: [newPatient.emergency_contact],
        username: newPatient.email,
        role: 'patient'
      }

      await api.post('/api/auth/signup/', signupData)
      setIsAddPatientOpen(false)
      setNewPatient({
        username: "",
        email: "",
        password: "",
        password2: "",
        first_name: "",
        last_name: "",
        role: "patient",
        phone: "",
        language: "FR",
        origin: "",
        insurance_provider: "",
        insurance_number: "",
        copay_percentage: 0,
        consent_given: false,
        consent_type: "GENERAL",
        date_of_birth: "",
        guardian: { first_name: "", last_name: "", relationship: "", phone: "" },
        emergency_contact: { first_name: "", last_name: "", relationship: "OTHER", phone: "", priority: 1, is_active: true, can_give_consent: false, notify_emergencies: true }
      })
      fetchData()
      toast({
        title: "Succès",
        description: "Patient créé avec succès !",
      })
    } catch (e: any) {
      console.error(e)
      let errorMsg = "Erreur lors de la création du patient"

      if (e.response?.data) {
        const data = e.response.data
        if (typeof data === 'string') {
          errorMsg = data
        } else if (data.error) {
          errorMsg = data.error
        } else if (data.detail) {
          errorMsg = data.detail
        } else if (data.username) {
          errorMsg = "Cet email/nom d'utilisateur est déjà utilisé"
        } else if (data.email) {
          errorMsg = "Cet email est déjà utilisé ou invalide"
        } else if (data.password2) {
          errorMsg = "Les mots de passe ne correspondent pas"
        } else {
          errorMsg = Object.entries(data)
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
      setNewAppointment({ patient: "", doctor: "", date: "", start_time: "", end_time: "" })
      fetchData()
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
        } else {
          errorMsg = typeof errors === 'string' ? errors : JSON.stringify(errors)
        }
      }

      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMsg,
      })
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Bienvenue, <span className="text-primary">{user?.first_name} !</span>
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-muted-foreground font-medium italic">Coordination et gestion fluide de la clinique.</p>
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
          <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3">
                <UserPlus className="h-5 w-5" />
                <span className="font-bold">Ajouter Patient</span>
                <Kbd className="bg-white/20 text-white border-none text-[10px]">P</Kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl glass border-none shadow-2xl overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Enregistrer un nouveau patient</DialogTitle>
              </DialogHeader>
              {/* Form content remains the same but within redesign context */}
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Prénom" value={newPatient.first_name} onChange={e => setNewPatient({ ...newPatient, first_name: e.target.value })} className="rounded-xl h-11 border-border/50" />
                  <Input placeholder="Nom" value={newPatient.last_name} onChange={e => setNewPatient({ ...newPatient, last_name: e.target.value })} className="rounded-xl h-11 border-border/50" />
                </div>
                {/* ... rest of the form ... */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs ml-1 font-bold text-primary/80">Date de naissance</Label>
                    <Input type="date" value={newPatient.date_of_birth} onChange={e => setNewPatient({ ...newPatient, date_of_birth: e.target.value })} className="rounded-xl h-11 border-border/50" />
                  </div>
                  <Input placeholder="Email" className="self-end rounded-xl h-11 border-border/50" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} />
                </div>

                {isMinor && (
                  <div className="space-y-3 p-4 border border-orange-200/50 bg-orange-50/30 backdrop-blur-sm rounded-2xl">
                    <div className="flex items-center gap-2 text-orange-700 font-bold text-sm">
                      <User className="h-4 w-4" />
                      Informations du Tuteur (Mineur)
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="Prénom du tuteur" value={newPatient.guardian.first_name} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, first_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                      <Input placeholder="Nom du tuteur" value={newPatient.guardian.last_name} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, last_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="Relation (ex: Père, Mère)" value={newPatient.guardian.relationship} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, relationship: e.target.value } })} className="bg-white/50 rounded-xl" />
                      <Input placeholder="Téléphone du tuteur" value={newPatient.guardian.phone} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, phone: e.target.value } })} className="bg-white/50 rounded-xl" />
                    </div>
                  </div>
                )}

                <div className="space-y-3 p-4 border border-primary/20 bg-primary/5 rounded-2xl">
                  <div className="flex items-center gap-2 text-primary font-bold text-sm">
                    <HeartPulse className="h-4 w-4" />
                    Contact d'Urgence
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Prénom" value={newPatient.emergency_contact.first_name} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, first_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                    <Input placeholder="Nom" value={newPatient.emergency_contact.last_name} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, last_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Select value={newPatient.emergency_contact.relationship} onValueChange={v => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, relationship: v as any } })}>
                      <SelectTrigger className="bg-white/50 h-10 rounded-xl">
                        <SelectValue placeholder="Relation" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-border/50">
                        <SelectItem value="SPOUSE">Conjoint(e)</SelectItem>
                        <SelectItem value="PARENT">Parent</SelectItem>
                        <SelectItem value="CHILD">Enfant</SelectItem>
                        <SelectItem value="SIBLING">Frère/Sœur</SelectItem>
                        <SelectItem value="FRIEND">Ami(e)</SelectItem>
                        <SelectItem value="OTHER">Autre</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input placeholder="Téléphone" value={newPatient.emergency_contact.phone} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, phone: e.target.value } })} className="bg-white/50 rounded-xl" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Téléphone" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} className="rounded-xl h-11" />
                  <Select value={newPatient.language} onValueChange={v => setNewPatient({ ...newPatient, language: v })}>
                    <SelectTrigger className="rounded-xl h-11">
                      <SelectValue placeholder="Langue" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="FR">Français</SelectItem>
                      <SelectItem value="AR">Arabe</SelectItem>
                      <SelectItem value="EN">Anglais</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Input placeholder="Origine" value={newPatient.origin} onChange={e => setNewPatient({ ...newPatient, origin: e.target.value })} className="rounded-xl h-11" />
                <div className="grid grid-cols-3 gap-4">
                  <Input placeholder="Mutuelle" value={newPatient.insurance_provider} onChange={e => setNewPatient({ ...newPatient, insurance_provider: e.target.value })} className="rounded-xl h-11" />
                  <Input placeholder="N° Mutuelle" value={newPatient.insurance_number} onChange={e => setNewPatient({ ...newPatient, insurance_number: e.target.value })} className="rounded-xl h-11" />
                  <Input type="number" placeholder="% Copaiement" value={newPatient.copay_percentage} onChange={e => setNewPatient({ ...newPatient, copay_percentage: parseFloat(e.target.value) || 0 })} className="rounded-xl h-11" />
                </div>
                <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-xl border border-border/50">
                  <input type="checkbox" id="consent" checked={newPatient.consent_given} onChange={e => setNewPatient({ ...newPatient, consent_given: e.target.checked })} className="h-5 w-5 rounded-md accent-primary" />
                  <Label htmlFor="consent" className="cursor-pointer font-semibold text-sm">Consentement éclairé obtenu</Label>
                  {newPatient.consent_given && (
                    <Select value={newPatient.consent_type} onValueChange={v => setNewPatient({ ...newPatient, consent_type: v })}>
                      <SelectTrigger className="w-[180px] h-9 ml-auto rounded-lg">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="GENERAL">Général</SelectItem>
                        <SelectItem value="DATA_SHARING">Partage de données</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input type="password" placeholder="Mot de passe" value={newPatient.password} onChange={e => setNewPatient({ ...newPatient, password: e.target.value })} className="rounded-xl h-11" />
                  <Input type="password" placeholder="Confirmer mot de passe" value={newPatient.password2} onChange={e => setNewPatient({ ...newPatient, password2: e.target.value })} className="rounded-xl h-11" />
                </div>
              </div>
              <DialogFooter className="pt-2">
                <Button onClick={handleCreatePatient} className="w-full h-12 rounded-2xl font-bold shadow-xl shadow-primary/20">Créer le patient</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddAppointmentOpen} onOpenChange={setIsAddAppointmentOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-12 px-6 rounded-2xl border-primary/20 text-primary hover:bg-primary/5 transition-all hover:scale-105 active:scale-95 gap-3">
                <Plus className="h-5 w-5" />
                <span className="font-bold">Rendez-vous</span>
                <Kbd className="bg-primary/10 border-none text-[10px]">R</Kbd>
              </Button>
            </DialogTrigger>
            <DialogContent className="glass border-none shadow-2xl rounded-3xl">
              <DialogHeader><DialogTitle className="text-2xl font-bold">Programmer un rendez-vous</DialogTitle></DialogHeader>
              <div className="grid gap-4 py-4">
                <Select onValueChange={v => setNewAppointment({ ...newAppointment, patient: v })}>
                  <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Sélectionner le patient" /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {patients.filter((p: any) => p.patient_id).map((p: any) => (
                      <SelectItem key={p.id} value={p.patient_id.toString()}>
                        {p.first_name} {p.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select onValueChange={v => setNewAppointment({ ...newAppointment, doctor: v })}>
                  <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Sélectionner le médecin" /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {doctors.map((d: any) => (
                      <SelectItem key={d.id} value={d.id.toString()}>
                        Dr. {d.first_name} {d.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {newAppointment.doctor && (
                  <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 shadow-inner">
                    <SmartSlotSuggestions
                      doctorId={parseInt(newAppointment.doctor)}
                      onSelect={(date: string, time: string) => setNewAppointment({ ...newAppointment, date, start_time: time })}
                    />
                  </div>
                )}

                <Input
                  type="date"
                  value={newAppointment.date}
                  onChange={e => setNewAppointment({ ...newAppointment, date: e.target.value })}
                  className="rounded-xl h-11"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="time"
                    placeholder="Début"
                    value={newAppointment.start_time}
                    onChange={e => setNewAppointment({ ...newAppointment, start_time: e.target.value })}
                    className="rounded-xl h-11"
                  />
                  <Input
                    type="time"
                    placeholder="Fin (optionnel)"
                    value={newAppointment.end_time}
                    onChange={e => setNewAppointment({ ...newAppointment, end_time: e.target.value })}
                    className="rounded-xl h-11"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreateAppointment} className="w-full h-12 rounded-2xl font-bold shadow-xl shadow-primary/20">Programmer le rendez-vous</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const colors = [
            "from-emerald-500/20 to-emerald-600/5 text-emerald-600 border-emerald-200/50",
            "from-blue-500/20 to-blue-600/5 text-blue-600 border-blue-200/50",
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass border-none shadow-2xl animate-in stagger-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-bold">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Calendar className="h-5 w-5" />
              </div>
              Rendez-vous du jour
            </CardTitle>
            <div className="bg-muted/50 p-1 rounded-xl border border-border/50">
              <Input
                type="date"
                className="w-36 h-8 border-none bg-transparent shadow-none focus-visible:ring-0 text-xs font-bold"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {appointments.filter(a => (a as any).date === selectedDate).length > 0 ?
                appointments.filter(a => (a as any).date === selectedDate).map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 bg-white/40 backdrop-blur-sm rounded-2xl border border-border/50 hover:border-primary/30 transition-all hover:shadow-md group">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary border border-primary/10">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground group-hover:text-primary transition-colors">{appointment.doctor_name} - {appointment.patient_name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <p className="text-xs font-semibold text-muted-foreground">{appointment.appointment_time}</p>
                          <span className={cn(
                            "px-2 py-0.5 text-[10px] uppercase font-black rounded-lg ml-2",
                            appointment.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                              appointment.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                appointment.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                                  'bg-rose-100 text-rose-700'
                          )}>
                            {appointment.status === 'pending' ? 'En attente' : appointment.status === 'confirmed' ? 'Confirmé' : appointment.status === 'completed' ? 'Terminé' : appointment.status === 'cancelled' ? 'Annulé' : appointment.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {appointment.status === 'pending' && (
                        <>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-emerald-100 hover:text-emerald-700" onClick={() => handleStatusChange(appointment.id, 'confirmed')} title="Confirmer">
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-rose-100 hover:text-rose-700" onClick={() => handleStatusChange(appointment.id, 'cancelled')} title="Annuler">
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-blue-100 hover:text-blue-700" onClick={() => openReschedule(appointment)} title="Reprogrammer">
                        <Clock className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-rose-100 hover:text-rose-700" onClick={() => handleDelete(appointment.id)} title="Supprimer">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="h-16 w-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                      <Calendar className="h-8 w-8 text-muted-foreground opacity-20" />
                    </div>
                    <p className="text-sm font-bold text-muted-foreground">Aucun rendez-vous pour cette date</p>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8 animate-in stagger-3">
          <Card className="glass border-none shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-3 text-xl font-bold">
                <div className="p-2 rounded-xl bg-accent/10 text-accent">
                  <ClipboardList className="h-5 w-5" />
                </div>
                Tâches Récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {tasks.length > 0 ? tasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-xl border text-sm transition-all hover:shadow-md cursor-pointer",
                      task.is_read
                        ? "bg-white/20 border-border/30 opacity-60"
                        : "bg-white/40 border-border/50"
                    )}
                    onClick={async () => {
                      if (!task.is_read) {
                        await notificationService.markAsRead(task.id)
                        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, is_read: true } : t))
                      }
                    }}
                  >
                    <span className={cn(
                      "h-2 w-2 rounded-full mt-1.5 flex-shrink-0",
                      task.notification_type === 'appointment' ? "bg-blue-500" :
                        task.notification_type === 'chat' ? "bg-green-500" :
                          task.notification_type === 'stock' ? "bg-amber-500" :
                            "bg-primary"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className={cn("font-semibold truncate", !task.is_read && "text-foreground")}>
                        {task.title}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {task.body}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded",
                          task.notification_type === 'appointment' ? "bg-blue-100 text-blue-700" :
                            task.notification_type === 'chat' ? "bg-green-100 text-green-700" :
                              task.notification_type === 'stock' ? "bg-amber-100 text-amber-700" :
                                "bg-primary/10 text-primary"
                        )}>
                          {task.notification_type_display}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(task.created_at).toLocaleString('fr-FR', {
                            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                    {!task.is_read && (
                      <span className="h-2 w-2 rounded-full bg-primary animate-pulse flex-shrink-0" title="Non lu" />
                    )}
                  </div>
                )) : (
                  <p className="text-sm font-medium text-muted-foreground italic px-2">Aucune notification récente</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-2xl">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-3 text-xl font-bold">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                Coordination
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start h-12 rounded-xl border-primary/10 hover:bg-primary/5 hover:text-primary transition-all font-bold"
                onClick={() => setIsCallListOpen(true)}
              >
                Appeler les patients du jour
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start h-12 rounded-xl border-primary/10 hover:bg-primary/5 hover:text-primary transition-all font-bold"
                onClick={() => setIsAvailabilityOpen(true)}
              >
                Vérifier les disponibilités
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isRescheduleOpen} onOpenChange={setIsRescheduleOpen}>
        <DialogContent className="glass border-none shadow-2xl rounded-3xl">
          <DialogHeader><DialogTitle className="text-2xl font-bold">Reprogrammer le rendez-vous</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            {selectedAppointment && (
              <>
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-primary/80 ml-1">Nouvelle Date</Label>
                  <Input type="date" value={selectedAppointment.date} onChange={e => setSelectedAppointment({ ...selectedAppointment, date: e.target.value })} className="rounded-xl h-11" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-primary/80 ml-1">Début</Label>
                    <Input type="time" value={selectedAppointment.start_time} onChange={e => setSelectedAppointment({ ...selectedAppointment, start_time: e.target.value })} className="rounded-xl h-11" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-primary/80 ml-1">Fin</Label>
                    <Input type="time" value={selectedAppointment.end_time} onChange={e => setSelectedAppointment({ ...selectedAppointment, end_time: e.target.value })} className="rounded-xl h-11" />
                  </div>
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button onClick={handleReschedule} className="w-full h-12 rounded-2xl font-bold shadow-xl shadow-primary/20">Mettre à jour l'horaire</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={!!apptToDelete} onOpenChange={(open) => !open && setApptToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Cela supprimera définitivement le rendez-vous.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog open={isCallListOpen} onOpenChange={setIsCallListOpen}>
        <DialogContent className="glass border-none shadow-2xl rounded-3xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
              <Phone className="h-6 w-6 text-primary" />
              Appels du jour
            </DialogTitle>
            <DialogDescription className="font-medium italic text-xs">
              L'appel sera effectué via l'application WhatsApp.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
            {appointments.filter(a => (a as any).date === selectedDate).length > 0 ? (
              appointments.filter(a => (a as any).date === selectedDate).map((appt: any) => (
                <div key={appt.id} className="flex items-center justify-between p-4 bg-white/40 rounded-2xl border border-border/50">
                  <div>
                    <p className="font-bold">{appt.patient_name}</p>
                    <p className="text-xs font-semibold text-muted-foreground">{appt.appointment_time}</p>
                  </div>
                  <Button size="sm" variant="outline" className="rounded-xl gap-2 font-bold border-emerald-200 text-emerald-700 hover:bg-emerald-50" asChild>
                    <a href={`https://wa.me/${appt.patient_phone?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                      <Plus className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-center py-8 text-muted-foreground font-medium">Aucun patient à appeler pour cette date.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isAvailabilityOpen} onOpenChange={setIsAvailabilityOpen}>
        <DialogContent className="glass border-none shadow-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold flex items-center gap-3">
              <Calendar className="h-6 w-6 text-primary" />
              Disponibilités Médecins
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {doctors.map((doctor) => (
              <div key={doctor.id} className="p-4 bg-white/40 rounded-2xl border border-border/50 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-bold">Dr. {doctor.first_name} {doctor.last_name}</p>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest">Actif</span>
                </div>
                <SmartSlotSuggestions
                  doctorId={doctor.id}
                  onSelect={(date, time) => {
                    setNewAppointment({ ...newAppointment, doctor: doctor.id.toString(), date, start_time: time });
                    setIsAvailabilityOpen(false);
                    setIsAddAppointmentOpen(true);
                  }}
                />
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div >
  )
}
