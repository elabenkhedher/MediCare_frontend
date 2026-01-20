"use client"

import { AuditLogDashboard } from "@/components/admin/AuditLogDashboard"

export default function AuditPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Journal d'Audit</h1>
                <p className="text-muted-foreground">
                    Suivi des actions et événements du système
                </p>
            </div>

            <AuditLogDashboard />
        </div>
    )
}
