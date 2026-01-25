"use client"

import { AuditLogDashboard } from "@/components/admin/AuditLogDashboard"

export default function AuditPage() {
    return (
        <div className="space-y-8 pb-12">
            <div className="animate-in">
                <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                    Journal d'<span className="text-primary">Audit</span>
                </h1>
                <p className="text-muted-foreground font-medium italic mt-2">
                    Traçabilité complète des événements système et sécurité.
                </p>
            </div>

            <AuditLogDashboard />
        </div>
    )
}
