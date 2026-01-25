import api from "@/lib/api"
import type { MedicalConsent } from "@/types"

export const consentService = {
    async getConsents(): Promise<MedicalConsent[]> {
        const response = await api.get("/api/consents/")
        const data = response.data
        return Array.isArray(data) ? data : data.results || []
    },

    async getPatientConsents(patientId: number | string): Promise<MedicalConsent[]> {
        const response = await api.get(`/api/consents/?patient=${patientId}`)
        const data = response.data
        return Array.isArray(data) ? data : data.results || []
    },

    async giveConsent(consentData: { consent_given: boolean, version: string, patient?: number }): Promise<MedicalConsent> {
        const response = await api.post<MedicalConsent>("/api/consents/", consentData)
        return response.data
    }
}
