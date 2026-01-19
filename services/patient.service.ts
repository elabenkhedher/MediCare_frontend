import api from "@/lib/api"
import type { Patient, MedicalDossier } from "@/types"

export const patientService = {
  async getPatients(): Promise<Patient[]> {
    const response = await api.get("/api/patients/")
    const data = response.data
    // Handle paginated response
    return Array.isArray(data) ? data : data.results || []
  },

  async getPatient(id: string): Promise<Patient> {
    const response = await api.get<Patient>(`/api/patients/${id}/`)
    return response.data
  },

  async createPatient(data: Partial<Patient>): Promise<Patient> {
    const response = await api.post<Patient>("/api/patients/", data)
    return response.data
  },

  async updatePatient(id: string, data: Partial<Patient>): Promise<Patient> {
    const response = await api.patch<Patient>(`/api/patients/${id}/`, data)
    return response.data
  },

  async getMedicalDossier(patientId: string): Promise<MedicalDossier> {
    const response = await api.get<MedicalDossier>(`/api/patients/${patientId}/medical-record/`)
    return response.data
  },

  async updateMedicalDossier(patientId: string, data: Partial<MedicalDossier>): Promise<MedicalDossier> {
    const response = await api.patch<MedicalDossier>(`/api/patients/${patientId}/medical-record/`, data)
    return response.data
  },

  async uploadDocument(patientId: string, formData: FormData): Promise<any> {
    const response = await api.post(`/api/patients/${patientId}/add-document/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data
  },

  async deleteDocument(documentId: string | number): Promise<void> {
    await api.delete(`/api/documents/${documentId}/`)
  },

  async getMyProfile(): Promise<Patient> {
    const response = await api.get<Patient>("/api/patients/me/")
    return response.data
  }
}
