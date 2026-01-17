import api from "@/lib/api"
import type { Consultation } from "@/types"

export const consultationService = {
  async getConsultations(): Promise<Consultation[]> {
    const response = await api.get("/api/consultations/")
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  async getConsultation(id: string): Promise<Consultation> {
    const response = await api.get<Consultation>(`/api/consultations/${id}/`)
    return response.data
  },

  async createConsultation(data: Partial<Consultation>): Promise<Consultation> {
    const response = await api.post<Consultation>("/api/consultations/", data)
    return response.data
  },

  async updateConsultation(id: string, data: Partial<Consultation>): Promise<Consultation> {
    const response = await api.patch<Consultation>(`/api/consultations/${id}/`, data)
    return response.data
  },

  async deleteConsultation(id: string): Promise<void> {
    await api.delete(`/api/consultations/${id}/`)
  }
}
