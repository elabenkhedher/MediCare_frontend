import api from "@/lib/api"

export interface DoctorAvailability {
    id: number
    doctor: number
    day_of_week: number | null
    specific_date: string | null
    start_time: string
    end_time: string
    slot_duration: number
    is_active: boolean
    created_at: string
    updated_at: string
}

export interface DoctorTimeOff {
    id: number
    doctor: number
    start_date: string
    end_date: string
    reason: 'vacation' | 'sick_leave' | 'personal' | 'conference' | 'other'
    notes: string
    is_all_day: boolean
    start_time: string | null
    end_time: string | null
    created_at: string
    updated_at: string
}

export interface AvailabilityFormData {
    day_of_week?: number | null
    specific_date?: string | null
    start_time: string
    end_time: string
    slot_duration?: number
    is_active?: boolean
}

export interface TimeOffFormData {
    start_date: string
    end_date: string
    reason: string
    notes?: string
    is_all_day?: boolean
    start_time?: string
    end_time?: string
}

const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

export const availabilityService = {
    getDayName(dayOfWeek: number): string {
        return DAY_NAMES[dayOfWeek] || 'Inconnu'
    },

    // Doctor Availability CRUD
    async getAvailabilities(doctorId?: number): Promise<DoctorAvailability[]> {
        const params = doctorId ? { doctor_id: doctorId } : {}
        const response = await api.get<any>("/api/availability/", { params })
        const data = response.data
        return Array.isArray(data) ? data : data.results || []
    },

    async createAvailability(data: AvailabilityFormData): Promise<DoctorAvailability> {
        const response = await api.post<DoctorAvailability>("/api/availability/", data)
        return response.data
    },

    async updateAvailability(id: number, data: Partial<AvailabilityFormData>): Promise<DoctorAvailability> {
        const response = await api.patch<DoctorAvailability>(`/api/availability/${id}/`, data)
        return response.data
    },

    async deleteAvailability(id: number): Promise<void> {
        await api.delete(`/api/availability/${id}/`)
    },

    // Doctor Time Off CRUD
    async getTimeOffs(doctorId?: number): Promise<DoctorTimeOff[]> {
        const params = doctorId ? { doctor_id: doctorId } : {}
        const response = await api.get<any>("/api/time-off/", { params })
        const data = response.data
        return Array.isArray(data) ? data : data.results || []
    },

    async createTimeOff(data: TimeOffFormData): Promise<DoctorTimeOff> {
        const response = await api.post<DoctorTimeOff>("/api/time-off/", data)
        return response.data
    },

    async updateTimeOff(id: number, data: Partial<TimeOffFormData>): Promise<DoctorTimeOff> {
        const response = await api.patch<DoctorTimeOff>(`/api/time-off/${id}/`, data)
        return response.data
    },

    async deleteTimeOff(id: number): Promise<void> {
        await api.delete(`/api/time-off/${id}/`)
    }
}
