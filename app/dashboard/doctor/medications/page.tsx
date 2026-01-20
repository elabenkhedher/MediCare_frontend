"use client"

import { MedicationManager } from "@/components/prescriptions/MedicationManager"

export default function MedicationsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Gestion des Médicaments</h1>
                <p className="text-muted-foreground">
                    Gérez votre catalogue personnel de médicaments fréquents pour accélérer vos prescriptions.
                </p>
            </div>

            <MedicationManager />
        </div>
    )
}
