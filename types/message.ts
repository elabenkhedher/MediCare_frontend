export interface ActionData {
    label: string;
    action_type: string;
    payload?: any;
}

export type MessagePriority = 'urgent' | 'important' | 'info' | 'normal';
export type MessageType = 'text' | 'action';

export interface Message {
    id: number;
    sender: number;
    recipient: number;
    sender_name: string;
    recipient_name: string;
    content: string;
    voice_message?: string;
    is_read: boolean;
    read_at?: string;
    created_at: string;
    priority: MessagePriority;
    message_type: MessageType;
    action_data?: ActionData;
    is_pinned: boolean;
}
