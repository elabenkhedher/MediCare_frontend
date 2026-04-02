import api from "@/lib/api"

export interface ReminderConfig {
    id: number
    is_enabled: boolean
    lead_time_hours: number
    send_email: boolean
    send_sms: boolean
    send_fcm: boolean
    message_template: string
    updated_at: string
}

export type NotificationType = 'chat' | 'appointment' | 'stock' | 'system'

export interface Notification {
    id: number
    title: string
    body: string
    notification_type: NotificationType
    notification_type_display: string
    is_read: boolean
    data: Record<string, any>
    created_at: string
}

export const notificationService = {
    async getReminderConfig(): Promise<ReminderConfig> {
        const response = await api.get("/api/notifications/config/")
        return response.data
    },

    async updateReminderConfig(data: Partial<ReminderConfig>): Promise<ReminderConfig> {
        const response = await api.post("/api/notifications/config/", data)
        return response.data
    },

    async registerFCMToken(registrationId: string, deviceType: string = "web"): Promise<any> {
        const response = await api.post("/api/notifications/register-device/", {
            registration_id: registrationId,
            device_type: deviceType
        })
        return response.data
    },

    async getNotifications(type?: NotificationType, isRead?: boolean): Promise<Notification[]> {
        const params: Record<string, string> = {}
        if (type) params.type = type
        if (isRead !== undefined) params.is_read = String(isRead)

        const response = await api.get("/api/notifications/list/", { params })
        return Array.isArray(response.data) ? response.data : response.data.results || []
    },

    async markAsRead(notificationId: number): Promise<void> {
        await api.post(`/api/notifications/list/${notificationId}/mark_read/`)
    },

    async markAllAsRead(): Promise<void> {
        await api.post("/api/notifications/list/mark_all_read/")
    }
}
