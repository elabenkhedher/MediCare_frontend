"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/hooks/use-language"
import { TopNavBar } from "@/components/top-nav-bar"
import { useToast } from "@/hooks/use-toast"
import axios from "axios"
import { getCurrentUserFromAPI } from "@/lib/auth"
import { RegisterPatientForm } from "@/components/dialogs/register-patient-form"
import Cookies from "js-cookie"
import { AddDoctorForm } from "@/components/dialogs/add-doctor-form"
import { ScheduleAppointmentForm } from "@/components/dialogs/schedule-appointment-form"

interface Doctor {
  id: string
  name: string
  specialty: string
  email: string
  patients?: number
}

interface Patient {
  id: string
  name: string
}

interface Appointment {
  id: string
  patientName: string
  doctorName: string
  date: string
  time: string
  status: "confirmed" | "pending" | "cancelled"
}

interface User {
  id: number
  username: string
  role: string
}

export function SecretaryDashboard() {
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<"overview" | "appointments" | "doctors" | "patients">("overview")
  const [searchTerm, setSearchTerm] = useState("")
  const [showRegisterPatient, setShowRegisterPatient] = useState(false)
  const [showAddDoctor, setShowAddDoctor] = useState(false)
  const [showScheduleAppointment, setShowScheduleAppointment] = useState(false)

  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [patientsCount, setPatientsCount] = useState<{ [key: string]: number }>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const token = Cookies.get("access_token");
        const [doctorsRes, appointmentsRes, patientsRes, userRes] = await Promise.all([
          axios.get("http://localhost:8000/api/accounts/users/?role=doctor", {
            headers: {
              "Authorization": token ? `Bearer ${token}` : "",
            },
          }),
          axios.get("http://localhost:8000/api/appointments/", {
            headers: {
              "Authorization": token ? `Bearer ${token}` : "",
            },
          }),
          axios.get("http://localhost:8000/api/accounts/users/?role=patient", {
            headers: {
              "Authorization": token ? `Bearer ${token}` : "",
            },
          }),
          getCurrentUserFromAPI(),
        ])

        const doctorsData = doctorsRes.data.map((doctor: any) => ({
          id: doctor.id.toString(),
          name: `Dr. ${doctor.first_name || ''} ${doctor.last_name || doctor.username}`,
          specialty: doctor.specialty || 'General Practitioner',
          email: doctor.email || '',
        }))
        setDoctors(doctorsData)
        setAppointments(appointmentsRes.data)

        const patientsData = patientsRes.data.map((patient: any) => ({
          id: patient.id.toString(),
          name: `${patient.first_name || ''} ${patient.last_name || patient.username}`,
        }))
        setPatients(patientsData)

        setUser(userRes)

        // Count patients per doctor dynamically
        const patientsPerDoctor: { [key: string]: Set<string> } = {}
        appointmentsRes.data.forEach((apt: any) => {
          if (!patientsPerDoctor[apt.doctor_name]) {
            patientsPerDoctor[apt.doctor_name] = new Set()
          }
          patientsPerDoctor[apt.doctor_name].add(apt.patient_name)
        })

        const count: { [key: string]: number } = {}
        Object.keys(patientsPerDoctor).forEach(doctor => {
          count[doctor] = patientsPerDoctor[doctor].size
        })
        setPatientsCount(count)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        toast({
          title: "Error",
          description: "Failed to fetch dashboard data",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  const filteredAppointments = appointments.filter(
    (apt) =>
      apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "cancelled":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-muted"
    }
  }
  const refreshDoctors = async () => {
  try {
    const doctorsRes = await axios.get("/api/doctors/")
    setDoctors(doctorsRes.data)
  } catch (error) {
    console.error("Error fetching doctors:", error)
    toast({
      title: "Error",
      description: "Failed to refresh doctors list",
      variant: "destructive",
    })
  }
}

  const handleDoctorAdded = async () => {
    await refreshDoctors()
    toast({
      title: "Success",
      description: "Doctor added successfully and list refreshed",
    })
  }

  const handlePatientAdded = async () => {
    try {
      const token = Cookies.get("access_token");
      const patientsRes = await axios.get("http://localhost:8000/api/accounts/users/?role=patient", {
        headers: {
          "Authorization": token ? `Bearer ${token}` : "",
        },
      })
      const patientsData = patientsRes.data.map((patient: any) => ({
        id: patient.id.toString(),
        name: `${patient.first_name || ''} ${patient.last_name || patient.username}`,
      }))
      setPatients(patientsData)
      toast({
        title: "Success",
        description: "Patient added successfully and list refreshed",
      })
    } catch (error) {
      console.error("Error fetching patients:", error)
      toast({
        title: "Error",
        description: "Failed to refresh patients list",
        variant: "destructive",
      })
    }
  }


  const today = new Date().toISOString().slice(0, 10)
  const totalDoctors = doctors.length
  const totalAppointments = appointments.length
  const confirmedToday = appointments.filter(apt => apt.status === "confirmed" && apt.date === today).length
  const pendingConfirmations = appointments.filter(apt => apt.status === "pending").length

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-muted-foreground">Loading dashboard...</div>
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNavBar title={user?.username || "Secretary"} subtitle={user?.role || "Secretary"} />

      {/* Tabs */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8">
            {(["overview", "appointments", "doctors", "patients"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium text-sm transition-colors relative ${
                  activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === "appointments" ? "Appointments" : tab === "doctors" ? "Doctors" : tab === "patients" ? "Patients" : "Overview"}
                {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary neon-glow" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Total Doctors</p>
                <p className="text-3xl font-bold text-primary mt-2">{totalDoctors}</p>
              </Card>
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Total Appointments</p>
                <p className="text-3xl font-bold text-accent mt-2">{totalAppointments}</p>
              </Card>
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Confirmed Today</p>
                <p className="text-3xl font-bold text-green-400 mt-2">{confirmedToday}</p>
              </Card>
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Pending Confirmations</p>
                <p className="text-3xl font-bold text-yellow-400 mt-2">{pendingConfirmations}</p>
              </Card>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                onClick={() => setShowScheduleAppointment(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow py-6 text-base"
              >
                Schedule Appointment
              </Button>
              <Button
                onClick={() => setShowAddDoctor(true)}
                variant="outline"
                className="border-border bg-transparent py-6 text-base"
              >
                Add New Doctor
              </Button>
              <Button
                onClick={() => setShowRegisterPatient(true)}
                variant="outline"
                className="border-border bg-transparent py-6 text-base"
              >
                Register Patient
              </Button>
            </div>
          </div>
        )}

        {/* Appointments */}
        {activeTab === "appointments" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">All Appointments</h2>
              <Button
                onClick={() => setShowScheduleAppointment(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow"
              >
                New Appointment
              </Button>
            </div>

            <div className="mb-4">
              <Input
                placeholder="Search by patient or doctor name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-input border-border focus:border-primary"
              />
            </div>

            <div className="space-y-3">
              {filteredAppointments.map(apt => (
                <Card key={apt.id} className="cyber-border p-6">
                  <div className="flex justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold">{apt.patientName}</h3>
                      <p className="text-sm text-muted-foreground">{apt.doctorName}</p>
                      <p className="text-sm text-muted-foreground">
                        {apt.date} at {apt.time}
                      </p>
                    </div>
                    <div className="flex gap-2 items-center">
                      <span className={`px-3 py-1 rounded text-xs font-medium border whitespace-nowrap ${getStatusColor(apt.status)}`}>
                        {apt.status}
                      </span>
                      <Button
                        onClick={() =>
                          toast({
                            title: "Manage Appointment",
                            description: `Managing appointment for ${apt.patientName}`,
                          })
                        }
                        variant="outline"
                        size="sm"
                        className="border-border bg-transparent"
                      >
                        Manage
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Doctors */}
        {activeTab === "doctors" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Doctors</h2>
              <Button
                onClick={() => setShowAddDoctor(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow"
              >
                Add Doctor
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {doctors.map(doctor => (
                <Card key={doctor.id} className="cyber-border p-6">
                  <h3 className="font-semibold text-lg">{doctor.name}</h3>
                  <p className="text-primary text-sm font-medium">{doctor.specialty}</p>
                  <p className="text-muted-foreground text-sm mt-2">{doctor.email}</p>
                  <div className="mt-4 p-3 bg-card/50 border border-border rounded">
                    <p className="text-muted-foreground text-xs">Active Patients</p>
                    <p className="text-2xl font-bold text-accent">{patientsCount[doctor.name] || 0}</p>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={() => router.push(`/profile/${doctor.id}`)}
                      variant="outline"
                      className="flex-1 border-border bg-transparent"
                    >
                      View Profile
                    </Button>
                    <Button
                      onClick={async () => {
                        try {
                          const token = Cookies.get("access_token");
                          await axios.delete(`http://localhost:8000/api/accounts/users/${doctor.id}/`, {
                            headers: {
                              "Authorization": token ? `Bearer ${token}` : "",
                            },
                          });
                          setDoctors(doctors.filter(d => d.id !== doctor.id));
                          toast({
                            title: "Doctor Deleted",
                            description: "Doctor has been successfully deleted.",
                          });
                        } catch (error) {
                          console.error('Error deleting doctor:', error);
                          toast({
                            title: 'Error',
                            description: 'Failed to delete doctor',
                            variant: 'destructive',
                          });
                        }
                      }}
                      variant="destructive"
                      className="flex-1"
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Patients */}
        {activeTab === "patients" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Patients</h2>
              <Button
                onClick={() => setShowRegisterPatient(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow"
              >
                Add Patient
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {patients.map(patient => (
                <Card key={patient.id} className="cyber-border p-6">
                  <h3 className="font-semibold text-lg">{patient.name}</h3>
                  <p className="text-primary text-sm font-medium">Patient</p>
                  <p className="text-muted-foreground text-sm mt-2">ID: {patient.id}</p>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={() => router.push(`/profile/${patient.id}`)}
                      variant="outline"
                      className="flex-1 border-border bg-transparent"
                    >
                      View Profile
                    </Button>
                    <Button
                      onClick={async () => {
                        try {
                          const token = Cookies.get("access_token");
                          await axios.delete(`http://localhost:8000/api/accounts/users/${patient.id}/`, {
                            headers: {
                              "Authorization": token ? `Bearer ${token}` : "",
                            },
                          });
                          setPatients(patients.filter(p => p.id !== patient.id));
                          toast({
                            title: "Patient Deleted",
                            description: "Patient has been successfully deleted.",
                          });
                        } catch (error) {
                          console.error('Error deleting patient:', error);
                          toast({
                            title: 'Error',
                            description: 'Failed to delete patient',
                            variant: 'destructive',
                          });
                        }
                      }}
                      variant="destructive"
                      className="flex-1"
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
<ScheduleAppointmentForm
  open={showScheduleAppointment}
  onOpenChange={setShowScheduleAppointment}
  doctors={doctors} // <- liste dynamique des docteurs
  patients={patients} // <- liste dynamique des patients
  onAddPatient={() => setShowRegisterPatient(true)}
/>
<RegisterPatientForm
  open={showRegisterPatient}
  onOpenChange={setShowRegisterPatient}
  onPatientAdded={handlePatientAdded}
/>
<AddDoctorForm
  open={showAddDoctor}
  onOpenChange={setShowAddDoctor}
  onDoctorAdded={handleDoctorAdded} // <- callback pour rafraîchir la liste
/>

    </div>
  )
}
