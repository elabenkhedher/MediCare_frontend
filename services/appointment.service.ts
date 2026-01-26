import api from "@/lib/api"
import type { Appointment } from "@/types"

export interface AvailableSlot {
  start_time: string
  end_time: string
  is_emergency: boolean
  duration: number
}

export interface AvailableSlotsResponse {
  doctor_id: string
  date: string
  slots: AvailableSlot[]
  count: number
  message?: string
}

export interface SmartSuggestionsResponse {
  doctor_id: string
  suggestions: {
    date: string
    start_time: string
    end_time: string
    is_emergency: boolean
  }[]
  count: number
}

export interface RescheduleData {
  date: string
  start_time: string
  end_time: string
}

export const appointmentService = {
  async getAppointments(): Promise<Appointment[]> {
    const response = await api.get<any>("/api/appointments/")
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  async getAppointment(id: string): Promise<Appointment> {
    const response = await api.get<Appointment>(`/api/appointments/${id}/`)
    return response.data
  },

  async createAppointment(data: Partial<Appointment>): Promise<Appointment> {
    const response = await api.post<Appointment>("/api/appointments/", data)
    return response.data
  },

  async updateAppointment(id: string, data: Partial<Appointment>): Promise<Appointment> {
    const response = await api.put<Appointment>(`/api/appointments/${id}/`, data)
    return response.data
  },

  async deleteAppointment(id: string): Promise<void> {
    await api.delete(`/api/appointments/${id}/`)
  },

  // Smart Scheduling Methods
  async getAvailableSlots(doctorId: number, date: string, includeEmergency: boolean = false): Promise<AvailableSlotsResponse> {
    const response = await api.get<AvailableSlotsResponse>("/api/appointments/available-slots/", {
      params: {
        doctor_id: doctorId,
        date: date,
        include_emergency: includeEmergency
      }
    })
    return response.data
  },

  async getSmartSuggestions(doctorId: number, priority: string = 'normal'): Promise<SmartSuggestionsResponse> {
    const response = await api.get<SmartSuggestionsResponse>("/api/appointments/smart-suggestions/", {
      params: {
        doctor_id: doctorId,
        priority: priority
      }
    })
    return response.data
  },

  async rescheduleAppointment(id: string, data: RescheduleData): Promise<Appointment> {
    const response = await api.post<Appointment>(`/api/appointments/${id}/reschedule/`, data)
    return response.data
  },

  async getAppointmentsByDoctor(doctorId: number, date?: string): Promise<Appointment[]> {
    const params: any = { doctor_id: doctorId }
    if (date) params.date = date
    const response = await api.get<any>("/api/appointments/", { params })
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  async getAppointmentsByPatient(patientId: number): Promise<Appointment[]> {
    const response = await api.get<any>("/api/appointments/by_patient/", {
      params: { patient_id: patientId }
    })
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  async reportDelay(minutes: number): Promise<void> {
    await api.post("/api/appointments/report-delay/", { delay_minutes: minutes })
  },

  // Doctor Availability Management
  async getAvailabilities(doctorId?: number): Promise<DoctorAvailability[]> {
    const params = doctorId ? { doctor_id: doctorId } : {}
    const response = await api.get<any>("/api/availability/", { params })
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  async createAvailability(data: Partial<DoctorAvailability>): Promise<DoctorAvailability> {
    const response = await api.post<DoctorAvailability>("/api/availability/", data)
    return response.data
  },

  async updateAvailability(id: number, data: Partial<DoctorAvailability>): Promise<DoctorAvailability> {
    const response = await api.put<DoctorAvailability>(`/api/availability/${id}/`, data)
    return response.data
  },

  async deleteAvailability(id: number): Promise<void> {
    await api.delete(`/api/availability/${id}/`)
  }
}

// Doctor Availability Type
export interface DoctorAvailability {
  id: number
  doctor: number
  doctor_name?: string
  day_of_week: number | null
  specific_date: string | null
  start_time: string
  end_time: string
  slot_duration: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}
