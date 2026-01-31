import api from "@/lib/api"
import type { Consultation } from "@/types"

/**
 * consultationService
 * Manages medical consultations between doctors and patients.
 */
export const consultationService = {
  /**
   * Retrieves a list of all consultations.
   */
  async getConsultations(): Promise<Consultation[]> {
    const response = await api.get("/api/consultations/")
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  /**
   * Retrieves a specific consultation by ID.
   */
  async getConsultation(id: string): Promise<Consultation> {
    const response = await api.get<Consultation>(`/api/consultations/${id}/`)
    return response.data
  },

  /**
   * Records a new consultation.
   */
  async createConsultation(data: Partial<Consultation>): Promise<Consultation> {
    const response = await api.post<Consultation>("/api/consultations/", data)
    return response.data
  },

  /**
   * Updates an existing consultation record.
   */
  async updateConsultation(id: string, data: Partial<Consultation>): Promise<Consultation> {
    const response = await api.patch<Consultation>(`/api/consultations/${id}/`, data)
    return response.data
  },

  /**
   * Deletes a consultation record.
   */
  async deleteConsultation(id: string): Promise<void> {
    await api.delete(`/api/consultations/${id}/`)
  }
}
