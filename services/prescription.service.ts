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
    const response = await api.patch<Prescription>(`/api/prescriptions/${id}/`, data)
    return response.data
  },

  async uploadPDF(id: string, pdfBlob: Blob): Promise<void> {
    const formData = new FormData()
    formData.append("pdf_file", pdfBlob, `prescription_${id}.pdf`)
    await api.patch(`/api/prescriptions/${id}/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
  },
}
