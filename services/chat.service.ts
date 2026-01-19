import api from "@/lib/api"
import type { User } from "@/types"

import { Message } from "@/types/message"

export type ChatMessage = Message

export const chatService = {
    async getContacts(): Promise<User[]> {
        const response = await api.get<User[]>("/api/chat/contacts/")
        return response.data
    },

    async getMessages(recipientId: string): Promise<ChatMessage[]> {
        const response = await api.get<ChatMessage[]>(`/api/chat/messages/?recipient=${recipientId}`)
        return response.data
    },

    async sendMessage(recipientId: number, content: string, voiceFile?: File, priority: string = 'normal', messageType: string = 'text', actionData?: any): Promise<ChatMessage> {
        const formData = new FormData()
        formData.append("recipient", recipientId.toString())
        formData.append("priority", priority)
        formData.append("message_type", messageType)
        if (content) formData.append("content", content)
        if (voiceFile) formData.append("voice_message", voiceFile)
        if (actionData) formData.append("action_data", JSON.stringify(actionData))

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

    async getUnreadCount(): Promise<number> {
        const response = await api.get<{ count: number }>("/api/chat/unread-count/")
        return response.data.count
    },

    async toggleConsultationMode(): Promise<{ status: string, is_in_consultation: boolean }> {
        const response = await api.post("/api/chat/consultation-mode/")
        return response.data
    },

    async pinMessage(messageId: number): Promise<ChatMessage> {
        const response = await api.put<ChatMessage>(`/api/chat/messages/${messageId}/pin/`)
        return response.data
    },

    async unpinMessage(messageId: number): Promise<ChatMessage> {
        const response = await api.put<ChatMessage>(`/api/chat/messages/${messageId}/unpin/`)
        return response.data
    },
}
