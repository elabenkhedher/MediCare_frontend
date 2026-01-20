import api from "@/lib/api"

export interface AuditLog {
    id: number
    timestamp: string
    actor_username: string
    actor_role: string
    action: string
    category: 'auth' | 'appointment' | 'patient' | 'document' | 'system'
    target_model: string
    target_id: number | null
    target_repr: string
    ip_address: string
    request_path: string
    request_method: string
    success: boolean
    error_message: string
    metadata: Record<string, any>
}

export interface AuditLogFilters {
    category?: string
    action?: string
    actor_username?: string
    success?: boolean
    target_model?: string
    start_date?: string
    end_date?: string
    search?: string
    page?: number
}

export interface PaginatedResponse<T> {
    count: number
    next: string | null
    previous: string | null
    results: T[]
}

export const auditService = {
    async getLogs(filters: AuditLogFilters = {}): Promise<PaginatedResponse<AuditLog>> {
        const params: Record<string, any> = {}

        if (filters.category) params.category = filters.category
        if (filters.action) params.action = filters.action
        if (filters.actor_username) params.actor_username = filters.actor_username
        if (filters.success !== undefined) params.success = filters.success
        if (filters.target_model) params.target_model = filters.target_model
        if (filters.search) params.search = filters.search
        if (filters.page) params.page = filters.page

        const response = await api.get<PaginatedResponse<AuditLog>>("/api/audit/logs/", { params })
        return response.data
    },

    async getLog(id: number): Promise<AuditLog> {
        const response = await api.get<AuditLog>(`/api/audit/logs/${id}/`)
        return response.data
    },

    // Export to CSV
    async exportToCSV(filters: AuditLogFilters = {}): Promise<void> {
        const logs: AuditLog[] = []
        let page = 1
        let hasMore = true

        // Fetch all pages
        while (hasMore) {
            const response = await this.getLogs({ ...filters, page })
            logs.push(...response.results)
            hasMore = response.next !== null
            page++
            // Safety limit
            if (page > 100) break
        }

        // Convert to CSV
        const headers = [
            'ID', 'Timestamp', 'User', 'Role', 'Action', 'Category',
            'Target', 'IP Address', 'Success', 'Error'
        ]

        const rows = logs.map(log => [
            log.id,
            log.timestamp,
            log.actor_username,
            log.actor_role,
            log.action,
            log.category,
            log.target_repr,
            log.ip_address,
            log.success ? 'Yes' : 'No',
            log.error_message
        ])

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        ].join('\n')

        // Download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`
        link.click()
        URL.revokeObjectURL(url)
    },

    // Helper to get action label
    getActionLabel(action: string): string {
        const labels: Record<string, string> = {
            'login_success': 'Connexion réussie',
            'login_failure': 'Échec de connexion',
            'logout': 'Déconnexion',
            'access_denied': 'Accès refusé',
            'appointment_created': 'RDV créé',
            'appointment_updated': 'RDV modifié',
            'appointment_cancelled': 'RDV annulé',
            'appointment_rescheduled': 'RDV reporté',
            'appointment_deleted': 'RDV supprimé',
            'patient_consultation': 'Consultation patient',
            'patient_modified': 'Patient modifié',
            'patient_deleted': 'Patient supprimé',
            'document_generated': 'Document généré',
            'document_deleted': 'Document supprimé'
        }
        return labels[action] || action
    },

    // Helper to get category label
    getCategoryLabel(category: string): string {
        const labels: Record<string, string> = {
            'auth': 'Authentification',
            'appointment': 'Rendez-vous',
            'patient': 'Patient',
            'document': 'Document',
            'system': 'Système'
        }
        return labels[category] || category
    }
}
