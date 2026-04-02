import { useState, useCallback, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Message } from '@/types/message';

interface UseSmartNotificationsProps {
    isInConsultation: boolean;
}

export function useSmartNotifications({ isInConsultation }: UseSmartNotificationsProps) {
    const { toast } = useToast();
    const [unreadCount, setUnreadCount] = useState(0);
    const [urgentCount, setUrgentCount] = useState(0);

    const handleNewMessage = useCallback((message: Message) => {
        // Update counters
        setUnreadCount(prev => prev + 1);
        if (message.priority === 'urgent') {
            setUrgentCount(prev => prev + 1);
        }

        // Smart Notification Logic
        if (isInConsultation) {
            if (message.priority === 'urgent') {
                // Urgent messages break through consultation mode
                playNotificationSound('urgent');
                toast({
                    title: "🔴 URGENT MESSAGE",
                    description: `From ${message.sender_name}: ${message.content}`,
                    variant: "destructive", // Red toast
                    duration: 10000,
                });
            } else {
                // Normal messages are silent/queued visually
                // Maybe just a subtle indicator or nothing if we want full silence
                // For now, let's just log or do a very subtle toast
                console.log("Message received during consultation (silenced):", message);
            }
        } else {
            // Normal behavior
            const soundType = message.priority === 'urgent' ? 'urgent' : 'normal';
            playNotificationSound(soundType);

            toast({
                title: message.priority === 'urgent' ? "🔴 Urgent Message" : "New Message",
                description: `From ${message.sender_name}: ${message.content}`,
                variant: message.priority === 'urgent' ? "destructive" : "default",
            });
        }
    }, [isInConsultation, toast]);

    const playNotificationSound = (type: 'normal' | 'urgent') => {
        try {
            const audio = new Audio(
                type === 'urgent'
                    ? '/sounds/urgent_alert.mp3'
                    : '/sounds/message_alert.mp3'
            );

            // Set volume and preload
            audio.volume = 0.5;

            const playPromise = audio.play();

            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    // Autoplay was prevented or file not found
                    if (error.name === 'NotAllowedError') {
                        console.warn("[Notifications] Audio play blocked: User must interact with the page first.");
                    } else if (error.name === 'NotSupportedError') {
                        console.warn(`[Notifications] Audio source failed to load. Check if file exists: ${audio.src}`);
                    } else {
                        console.error("[Notifications] Audio playback error:", error);
                    }
                });
            }
        } catch (err) {
            console.error("[Notifications] Failed to create audio object:", err);
        }
    };

    const resetCounts = () => {
        setUnreadCount(0);
        setUrgentCount(0);
    };

    return {
        unreadCount,
        urgentCount,
        handleNewMessage,
        resetCounts,
        setUnreadCount, // Allow manual setting from API
        setUrgentCount
    };
}
