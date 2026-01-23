"use client"

import { useState, useEffect } from "react"
import { settingsService, AppSetting } from "@/services/settings.service"

export interface CabinetSettings {
    name: string
    address: string
    phone: string
    email: string
    logoUrl: string
}

export function useCabinetSettings() {
    const [cabinet, setCabinet] = useState<CabinetSettings | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchCabinetSettings = async () => {
            try {
                const settings = await settingsService.getAll('cabinet')

                // Initialize with empty values if no settings found
                const cabinetData: CabinetSettings = {
                    name: "",
                    address: "",
                    phone: "",
                    email: "",
                    logoUrl: ""
                }

                settings.forEach((s: AppSetting) => {
                    if (s.key === 'CABINET_NAME' && s.value) cabinetData.name = s.value
                    if (s.key === 'CABINET_ADDRESS' && s.value) cabinetData.address = s.value
                    if (s.key === 'CABINET_PHONE' && s.value) cabinetData.phone = s.value
                    if (s.key === 'CABINET_EMAIL' && s.value) cabinetData.email = s.value
                    if (s.key === 'CABINET_LOGO_URL' && s.value) cabinetData.logoUrl = s.value
                })

                // Only set if we actually have some data, or at least show we tried
                setCabinet(cabinetData)
            } catch (error) {
                console.error("Failed to fetch cabinet settings", error)
            } finally {
                setLoading(false)
            }
        }

        fetchCabinetSettings()
    }, [])

    return { cabinet, loading }
}
