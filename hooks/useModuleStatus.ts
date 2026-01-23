"use client"

import { useState, useEffect, useCallback } from "react"
import settingsService, { ModuleStatus } from "@/services/settings.service"

export function useModuleStatus() {
    const [modules, setModules] = useState<Record<string, ModuleStatus>>({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<any>(null)

    const fetchModules = useCallback(async () => {
        try {
            setLoading(true)
            const data = await settingsService.getModules()
            setModules(data)
            setError(null)
        } catch (err) {
            console.error("Failed to fetch module status:", err)
            setError(err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchModules()
    }, [fetchModules])

    const isEnabled = (moduleKey: string): boolean => {
        // If we haven't loaded yet, assume true to avoid UI flickering 
        // or handle loading state in the component
        if (loading && Object.keys(modules).length === 0) return true

        // Look up in modules record
        const module = modules[moduleKey]
        return module ? module.enabled : true // Default to true if not found/error
    }

    return {
        modules,
        loading,
        error,
        isEnabled,
        refresh: fetchModules
    }
}
