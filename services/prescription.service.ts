import api from "@/lib/api"
import type { Prescription } from "@/types"

export const prescriptionService = {
  async getPrescriptions(): Promise<Prescription[]> {
    const response = await api.get("/api/prescriptions/")
    const data = response.data
    return Array.isArray(data) ? data : data.results || []
  },

  async getPrescription(id: string): Promise<Prescription> {
    const response = await api.get<Prescription>(`/api/prescriptions/${id}/`)
    return response.data
  },

  async createPrescription(data: Partial<Prescription>): Promise<Prescription> {
    const response = await api.post<Prescription>("/api/prescriptions/", data)
    return response.data
  },

  async updatePrescription(id: string, data: Partial<Prescription>): Promise<Prescription> {
    const response = await api.put<Prescription>(`/api/prescriptions/${id}/`, data)
    return response.data
  },
}
