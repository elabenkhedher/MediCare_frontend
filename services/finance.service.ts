import api from "@/lib/api"

export interface MonthlyRevenueItem {
    month: string
    label: string
    revenue: number
}

export interface DoctorRevenueItem {
    doctor_id: number
    doctor_name: string
    total_revenue: number
    invoice_count: number
}

export interface ExpenseCategoryItem {
    category: string
    category_name: string
    total: number
    count: number
}

export interface MoMComparison {
    current_month: string
    previous_month: string
    current_revenue: number
    previous_revenue: number
    change_amount: number
    change_percent: number
    trend: "up" | "down" | "stable"
}

export interface ProfitableActItem {
    act_id: number
    act_name: string
    total_revenue: number
    total_quantity: number
    avg_price: number
}

export interface DetailedReport {
    period: "daily" | "monthly" | "yearly"
    start_date: string
    end_date: string
    total_revenue: number
    total_expenses: number
    net_profit: number
    invoice_count: number
    payment_count: number
    payment_breakdown: Record<string, string>
    expense_breakdown: Record<string, string>
}

export const financeService = {
    async getMonthlyRevenue(): Promise<MonthlyRevenueItem[]> {
        const response = await api.get<MonthlyRevenueItem[]>("/api/finances/analytics/monthly-revenue/")
        return response.data
    },

    async getRevenueByDoctor(period: string = "monthly"): Promise<DoctorRevenueItem[]> {
        const response = await api.get<DoctorRevenueItem[]>("/api/finances/analytics/revenue-by-doctor/", {
            params: { period }
        })
        return response.data
    },

    async getExpensesByCategory(period: string = "monthly"): Promise<ExpenseCategoryItem[]> {
        const response = await api.get<ExpenseCategoryItem[]>("/api/finances/analytics/expenses-by-category/", {
            params: { period }
        })
        return response.data
    },

    async getMoMComparison(): Promise<MoMComparison> {
        const response = await api.get<MoMComparison>("/api/finances/analytics/mom-comparison/")
        return response.data
    },

    async getProfitableActs(): Promise<ProfitableActItem[]> {
        const response = await api.get<ProfitableActItem[]>("/api/finances/analytics/profitable-acts/")
        return response.data
    }
}

// Legacy services for existing finances dashboard
export const financeReportService = {
    async getStats(): Promise<any> {
        const response = await api.get("/api/finances/stats/")
        return response.data
    },
    async getDetailedReport(period: string = "monthly"): Promise<DetailedReport> {
        const response = await api.get<DetailedReport>("/api/finances/reports/", {
            params: { period }
        })
        return response.data
    }
}

export const invoiceService = {
    async getAll(filters?: any): Promise<any> {
        const response = await api.get("/api/finances/invoices/", { params: filters })
        return response.data
    },
    async getById(id: number): Promise<any> {
        const response = await api.get(`/api/finances/invoices/${id}/`)
        return response.data
    },
    async create(data: any): Promise<any> {
        const response = await api.post("/api/finances/invoices/", data)
        return response.data
    }
}

export const stockService = {
    async getAlerts(): Promise<any[]> {
        const response = await api.get("/api/finances/stock/alerts/")
        return response.data
    },
    async getAll(type?: string, lowStock?: boolean): Promise<any> {
        const params = { type, low_stock: lowStock }
        const response = await api.get("/api/finances/stock/", { params })
        return response.data
    },
    async create(data: any): Promise<any> {
        const response = await api.post("/api/finances/stock/", data)
        return response.data
    },
    async createMovement(data: any): Promise<any> {
        const response = await api.post("/api/finances/stock/movements/", data)
        return response.data
    }
}

export const paymentService = {
    async create(data: any): Promise<any> {
        const response = await api.post("/api/finances/payments/", data)
        return response.data
    },
    async getAll(invoiceId?: number): Promise<any> {
        const params = invoiceId ? { invoice: invoiceId } : {}
        const response = await api.get("/api/finances/payments/", { params })
        return response.data
    }
}

export const expenseService = {
    async getAll(filters?: any): Promise<any> {
        const response = await api.get("/api/finances/expenses/", { params: filters })
        return response.data
    },
    async create(data: any): Promise<any> {
        const response = await api.post("/api/finances/expenses/", data)
        return response.data
    },
    async delete(id: number): Promise<any> {
        const response = await api.delete(`/api/finances/expenses/${id}/`)
        return response.data
    }
}

export const supplierService = {
    async getAll(): Promise<any> {
        const response = await api.get("/api/finances/suppliers/")
        return response.data
    },
    async getById(id: number): Promise<any> {
        const response = await api.get(`/api/finances/suppliers/${id}/`)
        return response.data
    },
    async create(data: any): Promise<any> {
        const response = await api.post("/api/finances/suppliers/", data)
        return response.data
    },
    async update(id: number, data: any): Promise<any> {
        const response = await api.put(`/api/finances/suppliers/${id}/`, data)
        return response.data
    },
    async delete(id: number): Promise<any> {
        const response = await api.delete(`/api/finances/suppliers/${id}/`)
        return response.data
    }
}
