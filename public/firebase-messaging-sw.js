// public/firebase-messaging-sw.js
importScripts('https://www.gstatic.com/firebasejs/11.0.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.1/firebase-messaging-compat.js');

// These are public keys, they can be hardcoded here or replaced during build
// But for a simple setup, we just need them to match the project
firebase.initializeApp({
    apiKey: "AIzaSyC4szQsTDczbzvuuKi6qE4g8otJJmNT7zk",
    authDomain: "medicarehub-14659.firebaseapp.com",
    projectId: "medicarehub-14659",
    storageBucket: "medicarehub-14659.firebasestorage.app",
    messagingSenderId: "263788339957",
    appId: "1:263788339957:web:3d297738e096c0fc445bbc"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    const notificationTitle = payload.notification.title || 'MediCareHub';
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/icon.svg'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
