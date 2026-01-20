import { useEffect, useState } from "react";
import { getMessagingInstance } from "@/lib/firebase";
import { getToken, onMessage } from "firebase/messaging";
import axios from "axios";

const useFCM = () => {
    const [fcmToken, setFcmToken] = useState<string | null>(null);
    const [permission, setPermission] = useState<NotificationPermission>('default');

    useEffect(() => {
        if (typeof window !== "undefined" && 'Notification' in window) {
            const currentPermission = Notification.permission;
            setPermission(currentPermission);

            if (currentPermission === 'granted') {
                getTokenIfPossible();
            }
        }
    }, []);

    const getTokenIfPossible = async () => {
        try {
            console.log("Attempting to get FCM token...");
            const messaging = await getMessagingInstance();
            if (!messaging) {
                console.warn("Messaging not supported or not initialized");
                return;
            }

            const token = await getToken(messaging, {
                vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
            });

            if (token) {
                console.log("FCM Token retrieved successfuly");
                setFcmToken(token);
                await registerToken(token);
            } else {
                console.warn("No FCM token retrieved");
            }
        } catch (error) {
            console.error("Error getting FCM token:", error);
        }
    };

    const requestPermission = async () => {
        try {
            if (typeof window !== "undefined" && 'Notification' in window) {
                console.log("Requesting notification permission...");
                const permission = await Notification.requestPermission();
                setPermission(permission);

                if (permission === "granted") {
                    console.log("Permission granted, getting token...");
                    await getTokenIfPossible();
                } else {
                    console.warn("Permission denied for notifications");
                }
            }
        } catch (error) {
            console.error("An error occurred while requesting permission. ", error);
        }
    };

    const registerToken = async (token: string) => {
        try {
            const accessToken = localStorage.getItem('access_token');
            if (!accessToken) {
                console.warn("No access token found in localStorage, cannot register FCM device");
                return;
            }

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
            console.error("Error registering FCM token with backend:", error);
        }
    };

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;

        const setupListener = async () => {
            const messaging = await getMessagingInstance();
            if (messaging) {
                unsubscribe = onMessage(messaging, (payload) => {
                    console.log("Foreground Message received: ", payload);
                    if (payload.notification) {
                        new Notification(payload.notification.title || 'MediCareHub', {
                            body: payload.notification.body,
                            icon: '/icon.png'
                        });
                    }
                });
            }
        };

        setupListener();
        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, []);

    return { fcmToken, requestPermission, permission };
};

export default useFCM;
