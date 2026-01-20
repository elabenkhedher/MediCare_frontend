"use client"

import { useEffect } from "react";
import useFCM from "@/hooks/useFCM";

export default function FCMInit() {
    const { requestPermission } = useFCM();

    useEffect(() => {
        // We delay slightly to avoid blocking the main UI thread during initial load
        const timer = setTimeout(() => {
            requestPermission();
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    return null;
}
