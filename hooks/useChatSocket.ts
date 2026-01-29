import { useEffect, useRef, useState } from 'react'
import { useCurrentUser } from './useCurrentUser'

import { Message } from "@/types/message"

export type ChatMessage = Message

interface WebSocketMessage {
    type: 'new_message' | 'messages_read' | 'unread_count' | 'message_deleted'
    message?: ChatMessage
    reader_id?: number
    count?: number
    message_id?: number
}

export function useChatSocket() {
    const { user } = useCurrentUser()
    const [unreadCount, setUnreadCount] = useState(0)
    const [newMessage, setNewMessage] = useState<ChatMessage | null>(null)
    const [deletedMessageId, setDeletedMessageId] = useState<number | null>(null)
    const wsRef = useRef<WebSocket | null>(null)
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

    useEffect(() => {
        if (!user) return

        const connectWebSocket = () => {
            // Get the token from cookie (fallback to localStorage)
            // Get the token from localStorage (consistent with api.ts)
            const token = localStorage.getItem('access_token') || ''

            // Determine WebSocket URL based on current location
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
            const wsUrl = `${protocol}//${window.location.hostname}:8000/ws/chat/?token=${token}`
            console.log("WebSocket connecting to:", wsUrl); // Debug log

            const ws = new WebSocket(wsUrl)

            ws.onopen = () => {
                console.log('WebSocket connected')
            }

            ws.onmessage = (event) => {
                const data: WebSocketMessage = JSON.parse(event.data)

                if (data.type === 'new_message' && data.message) {
                    setNewMessage(data.message)
                } else if (data.type === 'unread_count' && data.count !== undefined) {
                    setUnreadCount(data.count)
                } else if (data.type === 'message_deleted' && data.message_id) {
                    setDeletedMessageId(data.message_id)
                }
            }

            ws.onerror = (error) => {
                console.error('WebSocket error:', error, 'ReadyState:', ws.readyState, 'URL:', wsUrl)
                // Try to reconnect if it's an abnormal closure
            }

            ws.onclose = (event) => {
                console.log('WebSocket disconnected, code:', event.code, 'reason:', event.reason, 'attempting to reconnect...')
                // Attempt to reconnect after 3 seconds
                reconnectTimeoutRef.current = setTimeout(() => {
                    connectWebSocket()
                }, 3000)
            }

            wsRef.current = ws
        }

        connectWebSocket()

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current)
            }
            if (wsRef.current) {
                wsRef.current.close()
            }
        }
    }, [user])

    return {
        unreadCount,
        newMessage,
        deletedMessageId,
        setUnreadCount,
        clearNewMessage: () => setNewMessage(null),
        clearDeletedMessage: () => setDeletedMessageId(null),
    }
}
