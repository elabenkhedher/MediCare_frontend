"use client"

import { AvailabilityManager } from "@/components/doctor/AvailabilityManager"
import { TimeOffManager } from "@/components/doctor/TimeOffManager"

export default function AvailabilityPage() {
    return (
        <div className="space-y-8 pb-12">
            <div className="animate-in">
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                    Gestion des <span className="text-primary">Disponibilités</span>
                </h1>
                <p className="text-muted-foreground font-medium italic mt-2">
                    Configurez vos horaires de travail et planifiez vos absences stratégiques.
                </p>
            </div>

            <div className="grid gap-8 animate-in stagger-2">
                <AvailabilityManager />
                <TimeOffManager />
            </div>
        </div>
    )
}
