import api from "@/lib/api"
import type { User } from "@/types"

export interface ChatMessage {
    id: number
    sender: number
    recipient: number
    sender_name: string
    recipient_name: string
    content: string
    voice_message: string | null
    is_read: boolean
    created_at: string
}

export const chatService = {
    async getContacts(): Promise<User[]> {
        const response = await api.get<User[]>("/api/chat/contacts/")
        return response.data
    },

    async getMessages(recipientId: string): Promise<ChatMessage[]> {
        const response = await api.get<ChatMessage[]>(`/api/chat/messages/?recipient=${recipientId}`)
        return response.data
    },

    async sendMessage(recipientId: number, content: string, voiceFile?: File): Promise<ChatMessage> {
        const formData = new FormData()
        formData.append("recipient", recipientId.toString())
        if (content) formData.append("content", content)
        if (voiceFile) formData.append("voice_message", voiceFile)

        const response = await api.post<ChatMessage>("/api/chat/messages/", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        })
        return response.data
    },

    async markAsRead(senderId: number): Promise<void> {
        await api.post("/api/chat/mark-read/", { sender_id: senderId })
    },

    async deleteMessage(messageId: number): Promise<void> {
        await api.delete(`/api/chat/messages/${messageId}/`)
    },
}
