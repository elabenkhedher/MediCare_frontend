import api from "@/lib/api"
import type { Patient, MedicalDossier } from "@/types"

/**
 * patientService
 * Handles patient management, medical dossiers, and document uploads.
 */
export const patientService = {
  /**
   * Retrieves a list of all patients.
   */
  async getPatients(): Promise<Patient[]> {
    const response = await api.get("/api/patients/")
    const data = response.data
    // Handle paginated response
    return Array.isArray(data) ? data : data.results || []
  },

  /**
   * Retrieves a specific patient by ID.
   */
  async getPatient(id: string): Promise<Patient> {
    const response = await api.get<Patient>(`/api/patients/${id}/`)
    return response.data
  },

  /**
   * Creates a new patient record.
   */
  async createPatient(data: Partial<Patient>): Promise<Patient> {
    const response = await api.post<Patient>("/api/patients/", data)
    return response.data
  },

  /**
   * Updates an existing patient record.
   */
  async updatePatient(id: string, data: Partial<Patient>): Promise<Patient> {
    const response = await api.patch<Patient>(`/api/patients/${id}/`, data)
    return response.data
  },

  /**
   * Fetches the medical dossier for a patient.
   */
  async getMedicalDossier(patientId: string): Promise<MedicalDossier> {
    const response = await api.get<MedicalDossier>(`/api/patients/${patientId}/medical-record/`)
    return response.data
  },

  /**
   * Updates the medical dossier for a patient.
   */
  async updateMedicalDossier(patientId: string, data: Partial<MedicalDossier>): Promise<MedicalDossier> {
    const response = await api.patch<MedicalDossier>(`/api/patients/${patientId}/medical-record/`, data)
    return response.data
  },

  /**
   * Uploads a document (PDF, image, etc.) for a patient.
   */
  async uploadDocument(patientId: string, formData: FormData): Promise<any> {
    const response = await api.post(`/api/patients/${patientId}/add-document/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data
  },

  /**
   * Deletes a specific document by its ID.
   */
  async deleteDocument(documentId: string | number): Promise<void> {
    await api.delete(`/api/documents/${documentId}/`)
  },

  /**
   * Retrieves the current patient's profile (for patient-role users).
   */
  async getMyProfile(): Promise<Patient> {
    const response = await api.get<Patient>("/api/patients/me/")
    return response.data
  }
}
