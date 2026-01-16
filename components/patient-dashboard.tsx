"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TopNavBar } from "@/components/top-nav-bar"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/hooks/use-language"
import axios from "axios"
import { getCurrentUserFromAPI } from "@/lib/auth"
import { BookAppointmentForm } from "@/components/dialogs/book-appointment-form"
import { HealthSummaryCard } from "@/components/health-summary-card"

interface User {
  id: number
  username: string
  role: string
}

interface Appointment {
  id: string
  doctor_name: string
  specialty: string
  date: string
  start_time: string
  status: "confirmed" | "pending" | "completed"
}

interface Prescription {
  id: string
  medicine: string
  dosage: string
  frequency: string
  duration: string
  doctorName: string
}

interface MedicalRecord {
  id: string
  type: string
  date: string
  notes: string
  doctor: string
}

export function PatientDashboard() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [patientData, setPatientData] = useState<any>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([])
  const [activeTab, setActiveTab] = useState<"overview" | "appointments" | "prescriptions" | "medical">("overview")
  const [loading, setLoading] = useState<boolean>(true)
  const [showBookAppointment, setShowBookAppointment] = useState(false)

  const calculateAge = (dateOfBirth: string) => {
    const birthDate = new Date(dateOfBirth)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--
    return age
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "completed":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30"
      default:
        return "bg-muted"
    }
  }

  // Fetch patient data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const currentUser = await getCurrentUserFromAPI()
        setUser(currentUser)

        // Fetch appointments with error handling
        let appointmentsData = []
        try {
          const appointmentsRes = await axios.get("/api/appointments/", { params: { patient_id: currentUser.id } })
          appointmentsData = appointmentsRes.data.results || appointmentsRes.data
        } catch (error) {
          console.warn("Failed to fetch appointments:", error)
        }

        // Fetch prescriptions with error handling
        let prescriptionsData = []
        try {
          const prescriptionsRes = await axios.get(`/api/prescriptions/patient/${currentUser.id}/`)
          prescriptionsData = prescriptionsRes.data.results || prescriptionsRes.data
        } catch (error) {
          console.warn("Failed to fetch prescriptions:", error)
        }

        // Fetch medical records with error handling
        let medicalRecordsData: MedicalRecord[] = []
        try {
          const medicalRecordsRes = await axios.get(`/api/patients/${currentUser.id}/medical-record/`)
          medicalRecordsData = medicalRecordsRes.data ? [medicalRecordsRes.data] : []
        } catch (error) {
          console.warn("Failed to fetch medical records:", error)
        }

        // Fetch patient data with error handling
        let patientData = null
        try {
          const patientDataRes = await axios.get(`/api/patients/${currentUser.id}/`)
          patientData = patientDataRes.data
        } catch (error) {
          console.warn("Failed to fetch patient data:", error)
        }

        setAppointments(appointmentsData)
        setPrescriptions(prescriptionsData)
        setMedicalRecords(medicalRecordsData)
        setPatientData(patientData)
      } catch (error) {
        console.error("Error fetching patient dashboard data:", error)
        toast({
          title: "Error",
          description: "Failed to fetch patient data",
          variant: "destructive"
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Function to refresh health summary data
  const refreshHealthSummary = async () => {
    try {
      const currentUser = await getCurrentUserFromAPI()
      const [appointmentsRes, medicalRecordsRes, patientDataRes] = await Promise.all([
        axios.get("/api/appointments/", { params: { patient_id: currentUser.id } }),
        axios.get("/api/patients/me/"),
        axios.get(`/api/patients/${currentUser.id}/`)
      ])

      setAppointments(appointmentsRes.data.results || appointmentsRes.data)
      setMedicalRecords(medicalRecordsRes.data ? [medicalRecordsRes.data] : [])
      setPatientData(patientDataRes.data)
    } catch (error) {
      console.error("Error refreshing health summary:", error)
      toast({
        title: "Error",
        description: "Failed to refresh health summary",
        variant: "destructive"
      })
    }
  }

  // Button handlers
  const handleViewDetails = (doctorName: string) =>
    toast({ title: "View Details", description: `Loading appointment details with ${doctorName}` })
  const handleBookAppointment = () => setShowBookAppointment(true)
  const handleMessageDoctor = () =>
    toast({ title: "Message Doctor", description: "Opening messaging interface" })
  const handleManageAppointment = (doctorName: string) =>
    toast({ title: "Manage Appointment", description: `Managing appointment with ${doctorName}` })
  const handleDownloadPrescription = (medicine: string) =>
    toast({ title: "Download Prescription", description: `Downloading prescription for ${medicine}` })
  const handleViewRecord = (recordType: string) =>
    toast({ title: "View Record", description: `Opening ${recordType.toLowerCase()} record` })

  if (loading) return <div className="flex justify-center items-center h-screen text-muted-foreground">Loading dashboard...</div>
  if (!user) return <div className="flex justify-center items-center h-screen text-muted-foreground">No user data available.</div>

  return (
    <div className="min-h-screen bg-background">
      <TopNavBar title={user.username} subtitle={`Patient ID: ${user.id}`} />

      {/* Tabs */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-8 overflow-x-auto">
            {(["overview", "appointments", "prescriptions", "medical"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 font-medium text-sm transition-colors relative whitespace-nowrap ${activeTab === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
              >
                {tab === "medical" ? "Medical Records" : tab.charAt(0).toUpperCase() + tab.slice(1)}
                {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary neon-glow" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Health Summary */}
            {user && (
              <HealthSummaryCard
                patientId={user.id}
                key={`health-summary-${user.id}`}
              />
            )}

            {/* Quick stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Active Prescriptions</p>
                <p className="text-3xl font-bold text-accent mt-2">{prescriptions.length}</p>
              </Card>
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Upcoming Appointments</p>
                <p className="text-3xl font-bold text-green-400 mt-2">{appointments.filter(a => a.status === "confirmed").length}</p>
              </Card>
              <Card className="cyber-border p-6">
                <p className="text-muted-foreground text-sm">Medical Records</p>
                <p className="text-3xl font-bold text-secondary mt-2">{medicalRecords.length}</p>
              </Card>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <Button onClick={handleBookAppointment} className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow py-6 text-base">Book New Appointment</Button>
              <Button onClick={handleMessageDoctor} variant="outline" className="border-border bg-transparent py-6 text-base">Message Doctor</Button>
            </div>
          </div>
        )}

        {activeTab === "appointments" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Appointments</h2>
              <Button onClick={handleBookAppointment} className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow">Book Appointment</Button>
            </div>
            <div className="space-y-3">
              {appointments.map(apt => (
                <Card key={apt.id} className="cyber-border p-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-lg">{apt.doctor_name}</h3>
                    <p className="text-primary text-sm font-medium">{apt.specialty}</p>
                    <p className="text-muted-foreground text-sm">{apt.date} at {apt.start_time}</p>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className={`px-3 py-1 rounded text-xs font-medium border ${getStatusColor(apt.status)}`}>{apt.status}</span>
                    <Button onClick={() => handleManageAppointment(apt.doctor_name)} variant="outline" size="sm" className="border-border bg-transparent">Manage</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "prescriptions" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-6">Active Prescriptions</h2>
            {prescriptions.map(p => (
              <Card key={p.id} className="cyber-border p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-semibold text-lg">{p.medicine}</h3>
                    <p className="text-accent text-sm font-medium">{p.dosage}</p>
                    <p className="text-muted-foreground text-sm mt-1">Doctor: {p.doctorName}</p>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div><p className="text-muted-foreground">Frequency</p><p className="font-medium">{p.frequency}</p></div>
                    <div><p className="text-muted-foreground">Duration</p><p className="font-medium">{p.duration}</p></div>
                  </div>
                </div>
                <Button onClick={() => handleDownloadPrescription(p.medicine)} variant="outline" className="w-full mt-4 border-border bg-transparent">Download Prescription</Button>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "medical" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-6">Medical Records</h2>
            {medicalRecords.map(r => (
              <Card key={r.id} className="cyber-border p-6 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{r.type}</h3>
                  <p className="text-muted-foreground text-sm">{r.notes}</p>
                  <p className="text-sm text-muted-foreground">Dr. {r.doctor}</p>
                </div>
                <Button onClick={() => handleViewRecord(r.type)} variant="outline" size="sm" className="border-border bg-transparent">View</Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Booking appointment dialog */}
      <BookAppointmentForm open={showBookAppointment} onOpenChange={setShowBookAppointment} />
    </div>
  )
}
