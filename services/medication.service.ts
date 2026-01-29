import api from '@/lib/api'
import { Medication } from '@/types'

export const medicationService = {
    getAll: async () => {
        const response = await api.get('/api/medications/')
        // Handle paginated response
        if (response.data && typeof response.data === 'object' && 'results' in response.data) {
            return response.data.results
        }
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
    },

    searchOfficial: async (query: string): Promise<Medication[]> => {
        const response = await api.get('/api/medications/search-official/', { params: { query } })
        return response.data
    }
}
