import api from '@/lib/api'
import { Medication } from '@/types'

export const medicationService = {
    getAll: async () => {
        const response = await api.get<Medication[]>('/api/medications/')
        return response.data
    },

    create: async (data: Omit<Medication, 'id'>) => {
        const response = await api.post<Medication>('/api/medications/', data)
        return response.data
    },

    update: async (id: number, data: Partial<Medication>) => {
        const response = await api.patch<Medication>(`/api/medications/${id}/`, data)
        return response.data
    },

    delete: async (id: number) => {
        await api.delete(`/api/medications/${id}/`)
    }
}
