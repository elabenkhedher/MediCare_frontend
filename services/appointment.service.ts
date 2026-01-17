import api from "@/lib/api"
import type { Appointment } from "@/types"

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
}
