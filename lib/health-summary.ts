import { getPatient } from "./patients"
import { getRendezVousByDate } from "./rendezvous"
import { getConsultationsByDate } from "./consultations"

export interface PatientData {
  id: number
  first_name: string
  last_name: string
  date_of_birth: string
  blood_type: string
  gender: string
  address: string
  phone_number: string
  email: string
}

export interface Appointment {
  id: string
  date: string
  start_time: string
  status: "confirmed" | "pending" | "completed"
  doctor_name: string
  specialty: string
}

export interface MedicalRecord {
  id: string
  date: string
  type: string
  notes: string
  doctor: string
}

export interface HealthSummaryData {
  patientData: PatientData | null
  appointments: Appointment[]
  medicalRecords: MedicalRecord[]
}

export async function fetchPatientData(patientId: number): Promise<HealthSummaryData> {
  try {
    // Fetch patient data using the existing function
    const patientRes = await getPatient(patientId)
    
    // Fetch appointments for this patient - using the correct endpoint
    let appointmentsData: any[] = []
    try {
      const appointmentsRes = await fetch(`/api/appointments/?patient_id=${patientId}`)
      if (appointmentsRes.ok) {
        const data = await appointmentsRes.json()
        appointmentsData = Array.isArray(data) ? data : data.results || []
      }
    } catch (error) {
      console.warn("Failed to fetch appointments:", error)
    }
    
    // Fetch medical records for this patient - using the correct endpoint from URLs
    let medicalRecordsData: any[] = []
    try {
      const medicalRecordsRes = await fetch(`/api/patients/${patientId}/medical-record/`)
      if (medicalRecordsRes.ok) {
        const data = await medicalRecordsRes.json()
        medicalRecordsData = Array.isArray(data) ? data : [data] // Single record endpoint
      }
    } catch (error) {
      console.warn("Failed to fetch medical records:", error)
    }

    return {
      patientData: patientRes,
      appointments: appointmentsData,
      medicalRecords: medicalRecordsData
    }
  } catch (error) {
    console.error("Error fetching patient data:", error)
    // Return empty data instead of throwing to allow partial rendering
    return {
      patientData: null,
      appointments: [],
      medicalRecords: []
    }
  }
}