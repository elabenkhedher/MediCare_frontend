"use client"

import { AvailabilityManager } from "@/components/doctor/AvailabilityManager"
import { TimeOffManager } from "@/components/doctor/TimeOffManager"

export default function AvailabilityPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Gestion des Disponibilités</h1>
                <p className="text-muted-foreground">
                    Configurez vos horaires de travail et planifiez vos absences
                </p>
            </div>

            <div className="grid gap-6">
                <AvailabilityManager />
                <TimeOffManager />
            </div>
        </div>
    )
}
