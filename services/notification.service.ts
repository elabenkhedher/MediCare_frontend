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
    }
}
