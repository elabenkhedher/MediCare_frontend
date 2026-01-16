"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/hooks/use-language"
import { TopNavBar } from "@/components/top-nav-bar"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { getCurrentUserFromAPI, type User } from "@/lib/auth"
import { RegisterPatientForm } from "@/components/dialogs/register-patient-form"


interface Patient {
  id: string
  name: string
  email: string
  phone: string
  lastVisit: string
}

interface Appointment {
  id: string
  patient_name: string
  date: string
  start_time: string
  status: "confirmed" | "pending" | "completed" | "cancelled"
}

interface DoctorDashboardProps {
  user?: User | null;
}

export function DoctorDashboard({ user: initialUser }: DoctorDashboardProps) {
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState<"overview" | "patients" | "appointments">("overview")
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(initialUser || null)
  const [showRegisterPatient, setShowRegisterPatient] = useState(false)


  // Couleur des statuts
  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-green-500/20 text-green-400 border-green-500/30"
      case "pending": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "completed": return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      case "cancelled": return "bg-red-500/20 text-red-400 border-red-500/30"
      default: return "bg-muted"
    }
  }

  // Récupération user + données
  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        let currentUser = initialUser
        if (!currentUser) {
          currentUser = await getCurrentUserFromAPI()
          setUser(currentUser)
        }
        if (currentUser?.id) {
          const [aptRes, patientRes] = await Promise.all([
            axios.get("/api/appointments/", { params: { doctor_id: currentUser.id } }),
            axios.get("/api/patients/", { params: { doctor_id: currentUser.id } })
          ])
          setAppointments(aptRes.data)
          setPatients(patientRes.data)
        }
      } catch (error) {
        console.error(error)
        toast({
          title: "Error",
          description: "Failed to fetch dashboard data",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [initialUser])

  // Statistiques
  const todaysAppointments = appointments.filter(a => a.date === new Date().toISOString().slice(0, 10)).length
  const pendingConsultations = appointments.filter(a => a.status === "pending").length

  // Handlers
  const handleAddPatient = () => toast({ title: "Add Patient", description: "Patient registration form opened" })
  const handleViewRecords = (patientName: string) => toast({ title: "View Records", description: `Opening medical records for ${patientName}` })
  const handleAppointmentDetails = (patientName: string) => toast({ title: "Appointment Details", description: `Loading appointment details for ${patientName}` })

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <TopNavBar title={user?.username || "Dr. Ahmed Hassan"} subtitle={user?.role || "Cardiologist"} />

      {/* Navigation tabs */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {(["overview", "patients", "appointments"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium text-sm transition-colors relative ${activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                {t(tab as any) || tab}
                {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary neon-glow" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        ) : (
          <>
            {/* Overview */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="cyber-border p-6">
                    <p className="text-muted-foreground text-sm">Today's Appointments</p>
                    <p className="text-3xl font-bold text-primary mt-2">{todaysAppointments}</p>
                  </Card>
                  <Card className="cyber-border p-6">
                    <p className="text-muted-foreground text-sm">Active Patients</p>
                    <p className="text-3xl font-bold text-accent mt-2">{patients.length}</p>
                  </Card>
                  <Card className="cyber-border p-6">
                    <p className="text-muted-foreground text-sm">Pending Consultations</p>
                    <p className="text-3xl font-bold text-secondary mt-2">{pendingConsultations}</p>
                  </Card>
                </div>

                <Card className="cyber-border p-6">
                  <h2 className="text-xl font-bold mb-4">Upcoming Appointments</h2>
                  <div className="space-y-3">
                    {appointments.length > 0 ? (
                      appointments.map(apt => (
                        <div key={apt.id} className="flex justify-between items-center p-4 bg-card/50 border border-border rounded">
                          <div>
                            <p className="font-medium">{apt.patient_name}</p>
                            <p className="text-sm text-muted-foreground">{apt.date} {apt.start_time}</p>
                          </div>
                          <span className={`px-3 py-1 rounded text-xs font-medium border ${getStatusColor(apt.status)}`}>
                            {apt.status}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No appointments found</p>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* Patients */}
            {activeTab === "patients" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">My Patients</h2>
                    <Button
                      onClick={() => setShowRegisterPatient(true)}
                      variant="outline"
                      className="border-border bg-transparent py-6 text-base"
                    >
                      Add Patient
                    </Button>
                </div>
                <div className="space-y-3">
                  {patients.map(patient => (
                    <Card key={patient.id} className="cyber-border p-6">
                      <div className="flex justify-between items-start md:items-center">
                        <div>
                          <h3 className="font-semibold">{patient.name}</h3>
                          <p className="text-sm text-muted-foreground">{patient.email}</p>
                          <p className="text-sm text-muted-foreground">{patient.phone}</p>
                          <p className="text-xs text-muted-foreground mt-2">Last visit: {patient.lastVisit}</p>
                        </div>
                        <Button onClick={() => handleViewRecords(patient.name)} variant="outline" className="border-border bg-transparent">
                          View Records
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Appointments */}
            {activeTab === "appointments" && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold mb-6">All Appointments</h2>
                <div className="space-y-3">
                  {appointments.map(apt => (
                    <Card key={apt.id} className="cyber-border p-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold">{apt.patient_name}</h3>
                          <p className="text-sm text-muted-foreground">{apt.date} {apt.start_time}</p>
                        </div>
                        <div className="flex gap-2 items-center">
                          <span className={`px-3 py-1 rounded text-xs font-medium border ${getStatusColor(apt.status)}`}>
                            {apt.status}
                          </span>
                          <Button
                            onClick={() => handleAppointmentDetails(apt.patient_name)}
                            variant="outline"
                            size="sm"
                            className="border-border bg-transparent"
                          >
                            Details
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <RegisterPatientForm open={showRegisterPatient} onOpenChange={setShowRegisterPatient} />
    </div>
  )
}
