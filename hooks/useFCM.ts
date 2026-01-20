import { useEffect, useState } from "react";
import { messaging } from "@/lib/firebase";
import { getToken, onMessage } from "firebase/messaging";
import axios from "axios";

const useFCM = () => {
    const [fcmToken, setFcmToken] = useState<string | null>(null);
    const [permission, setPermission] = useState<NotificationPermission>('default');

    useEffect(() => {
        if (typeof window !== "undefined" && 'Notification' in window) {
            setPermission(Notification.permission);
        }
    }, []);

    const requestPermission = async () => {
        try {
            if (typeof window !== "undefined" && 'Notification' in window) {
                const permission = await Notification.requestPermission();
                setPermission(permission);

                if (permission === "granted") {
                    const token = await getToken(messaging, {
                        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
                    });
                    if (token) {
                        setFcmToken(token);
                        // Send token to backend
                        await registerToken(token);
                    }
                }
            }
        } catch (error) {
            console.error("An error occurred while retrieving token. ", error);
        }
    };

    const registerToken = async (token: string) => {
        try {
            const accessToken = localStorage.getItem('access_token');
            if (!accessToken) return;

            await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/api/notifications/register-device/`,
                { registration_id: token, device_type: 'web' },
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            console.log("FCM Token registered with backend");
        } catch (error) {
            console.error("Error registering FCM token:", error);
        }
    };

    useEffect(() => {
        if (messaging) {
            const unsubscribe = onMessage(messaging, (payload) => {
                console.log("Foreground Message received. ", payload);
                // You can show a toast here using sonner/hot-toast
                if (payload.notification) {
                    // Example: toast(payload.notification.title, { description: payload.notification.body })
                    new Notification(payload.notification.title || 'New Message', {
                        body: payload.notification.body,
                        icon: '/icon.png'
                    });
                }
            });
            return () => unsubscribe();
        }
    }, []);

    return { fcmToken, requestPermission, permission };
};

export default useFCM;
