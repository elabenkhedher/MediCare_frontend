import api from "@/lib/api"

export interface StatItem {
    label: string
    value: string | number
    color: string
}

export const statsService = {
    async getStats(): Promise<StatItem[]> {
        const response = await api.get<StatItem[]>("/api/auth/stats/")
        return response.data
    },
}
