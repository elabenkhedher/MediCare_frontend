// services/finance.service.ts
// Frontend service for MediCare Hub Finances module API integration

import type {
    Invoice,
    InvoiceListItem,
    InvoiceFilters,
    Payment,
    PaymentListItem,
    CreatePaymentDto,
    Treasury,
    TreasuryTransaction,
    TreasuryTransactionFilters,
    Expense,
    CreateExpenseDto,
    ExpenseFilters,
    Supplier,
    SupplierListItem,
    CreateSupplierDto,
    Stock,
    StockMovement,
    CreateStockMovementDto,
    FinancialReport,
    FinanceStats,
    PaginatedResponse,
    CreateInvoiceDto,
} from '@/types/finance.types';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000') + '/api';

// Helper function to get auth headers
function getAuthHeaders(): HeadersInit {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };
}

// Helper function to build query string from filters
function buildQueryString(filters: Record<string, string | number | undefined>): string {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.append(key, String(value));
        }
    });
    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
}

// Helper function to handle fetch errors
function handleFetchError(response: Response, defaultMessage: string): never {
    const errorText = response.text();
    throw new Error(`${defaultMessage}: ${response.status} ${response.statusText} - ${errorText}`);
}

// ============ Invoice Service ============

export const invoiceService = {
    /**
     * Get paginated list of invoices with optional filters
     */
    async getAll(filters?: InvoiceFilters): Promise<PaginatedResponse<InvoiceListItem>> {
        const queryString = filters ? buildQueryString(filters as Record<string, any>) : '';
        const response = await fetch(`${API_URL}/finances/invoices/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch invoices: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Get single invoice by ID
     */
    async getById(id: number): Promise<Invoice> {
        const response = await fetch(`${API_URL}/finances/invoices/${id}/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch invoice: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Cancel an invoice (Admin only)
     */
    async cancel(id: number, reason: string): Promise<Invoice> {
        const response = await fetch(`${API_URL}/finances/invoices/${id}/cancel/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ reason }),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to cancel invoice: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Create a new invoice manually
     */
    async create(data: CreateInvoiceDto): Promise<Invoice> {
        const response = await fetch(`${API_URL}/finances/invoices/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Failed to create invoice';
            try {
                const error = JSON.parse(errorText);
                errorMessage = error.detail || error.message || errorMessage;
            } catch {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(`Failed to create invoice: ${response.status} ${response.statusText} - ${errorMessage}`);
        }
        return response.json();
    },
};

// ============ Payment Service ============

export const paymentService = {
    /**
     * Get payments for an invoice or all payments
     */
    async getAll(invoiceId?: number): Promise<PaginatedResponse<PaymentListItem>> {
        const queryString = invoiceId ? `?invoice=${invoiceId}` : '';
        const response = await fetch(`${API_URL}/finances/payments/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch payments: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Get single payment by ID
     */
    async getById(id: number): Promise<Payment> {
        const response = await fetch(`${API_URL}/finances/payments/${id}/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch payment: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Create a new payment
     */
    async create(data: CreatePaymentDto): Promise<Payment> {
        const response = await fetch(`${API_URL}/finances/payments/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || error.amount?.[0] || 'Failed to create payment');
        }
        return response.json();
    },

    /**
     * Cancel a payment (Admin only)
     */
    async cancel(id: number, reason: string): Promise<Payment> {
        const response = await fetch(`${API_URL}/finances/payments/${id}/cancel/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ reason }),
        });
        if (!response.ok) throw new Error('Failed to cancel payment');
        return response.json();
    },
};

// ============ Treasury Service ============

export const treasuryService = {
    /**
     * Get current treasury status
     */
    async getCurrent(): Promise<Treasury> {
        const response = await fetch(`${API_URL}/finances/treasury/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch treasury');
        return response.json();
    },

    /**
     * Get treasury transactions
     */
    async getTransactions(filters?: TreasuryTransactionFilters): Promise<PaginatedResponse<TreasuryTransaction>> {
        const queryString = filters ? buildQueryString(filters as Record<string, any>) : '';
        const response = await fetch(`${API_URL}/finances/treasury/transactions/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch transactions');
        return response.json();
    },
};

// ============ Expense Service ============

export const expenseService = {
    /**
     * Get paginated list of expenses
     */
    async getAll(filters?: ExpenseFilters): Promise<PaginatedResponse<Expense>> {
        const queryString = filters ? buildQueryString(filters as Record<string, any>) : '';
        const response = await fetch(`${API_URL}/finances/expenses/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch expenses');
        return response.json();
    },

    /**
     * Get single expense by ID
     */
    async getById(id: number): Promise<Expense> {
        const response = await fetch(`${API_URL}/finances/expenses/${id}/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch expense');
        return response.json();
    },

    /**
     * Create a new expense
     */
    async create(data: CreateExpenseDto): Promise<Expense> {
        const formData = new FormData();
        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                if (key === 'receipt' && value instanceof File) {
                    formData.append(key, value);
                } else {
                    formData.append(key, String(value));
                }
            }
        });

        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
        const response = await fetch(`${API_URL}/finances/expenses/`, {
            method: 'POST',
            headers: {
                ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            body: formData,
        });
        if (!response.ok) throw new Error('Failed to create expense');
        return response.json();
    },

    /**
     * Update an expense
     */
    async update(id: number, data: Partial<CreateExpenseDto>): Promise<Expense> {
        const response = await fetch(`${API_URL}/finances/expenses/${id}/`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) throw new Error('Failed to update expense');
        return response.json();
    },

    /**
     * Delete an expense
     */
    async delete(id: number): Promise<void> {
        const response = await fetch(`${API_URL}/finances/expenses/${id}/`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete expense');
    },
};

// ============ Supplier Service ============

export const supplierService = {
    /**
     * Get all suppliers
     */
    async getAll(type?: string, isActive?: boolean): Promise<PaginatedResponse<SupplierListItem>> {
        const filters: Record<string, string | undefined> = {};
        if (type) filters.type = type;
        if (isActive !== undefined) filters.is_active = String(isActive);
        const queryString = buildQueryString(filters);

        const response = await fetch(`${API_URL}/finances/suppliers/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch suppliers: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Get single supplier by ID
     */
    async getById(id: number): Promise<Supplier> {
        const response = await fetch(`${API_URL}/finances/suppliers/${id}/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to fetch supplier: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },

    /**
     * Create a new supplier
     */
    async create(data: CreateSupplierDto): Promise<Supplier> {
        const response = await fetch(`${API_URL}/finances/suppliers/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Failed to create supplier';
            try {
                const error = JSON.parse(errorText);
                errorMessage = error.detail || error.message || errorMessage;
            } catch {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(`Failed to create supplier: ${response.status} ${response.statusText} - ${errorMessage}`);
        }
        return response.json();
    },

    /**
     * Update a supplier
     */
    async update(id: number, data: Partial<CreateSupplierDto>): Promise<Supplier> {
        const response = await fetch(`${API_URL}/finances/suppliers/${id}/`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Failed to update supplier';
            try {
                const error = JSON.parse(errorText);
                errorMessage = error.detail || error.message || errorMessage;
            } catch {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(`Failed to update supplier: ${response.status} ${response.statusText} - ${errorMessage}`);
        }
        return response.json();
    },

    /**
     * Delete a supplier
     */
    async delete(id: number): Promise<void> {
        const response = await fetch(`${API_URL}/finances/suppliers/${id}/`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete supplier');
    },
};

// ============ Stock Service ============

export const stockService = {
    /**
     * Get all stock items
     */
    async getAll(type?: string, lowStock?: boolean): Promise<PaginatedResponse<Stock>> {
        const filters: Record<string, string | undefined> = {};
        if (type) filters.type = type;
        if (lowStock) filters.low_stock = 'true';
        const queryString = buildQueryString(filters);

        const response = await fetch(`${API_URL}/finances/stock/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch stock');
        return response.json();
    },

    /**
     * Get low stock alerts
     */
    async getAlerts(): Promise<Stock[]> {
        const response = await fetch(`${API_URL}/finances/stock/alerts/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch stock alerts');
        return response.json();
    },

    /**
     * Get single stock item by ID
     */
    async getById(id: number): Promise<Stock> {
        const response = await fetch(`${API_URL}/finances/stock/${id}/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch stock item');
        return response.json();
    },

    /**
     * Create a new stock item
     */
    async create(data: Omit<Stock, 'id' | 'created_at' | 'updated_at' | 'is_low_stock' | 'total_value' | 'type_display' | 'supplier_name'>): Promise<Stock> {
        const response = await fetch(`${API_URL}/finances/stock/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Failed to create stock item';
            try {
                const error = JSON.parse(errorText);
                errorMessage = error.detail || error.message || errorMessage;
            } catch {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(`Failed to create stock item: ${response.status} ${response.statusText} - ${errorMessage}`);
        }
        return response.json();
    },

    /**
     * Update stock item
     */
    async update(id: number, data: Partial<Stock>): Promise<Stock> {
        const response = await fetch(`${API_URL}/finances/stock/${id}/`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorText = await response.text();
            let errorMessage = 'Failed to update stock item';
            try {
                const error = JSON.parse(errorText);
                errorMessage = error.detail || error.message || errorMessage;
            } catch {
                errorMessage = errorText || errorMessage;
            }
            throw new Error(`Failed to update stock item: ${response.status} ${response.statusText} - ${errorMessage}`);
        }
        return response.json();
    },

    /**
     * Get stock movements
     */
    async getMovements(stockId?: number): Promise<PaginatedResponse<StockMovement>> {
        const queryString = stockId ? `?stock=${stockId}` : '';
        const response = await fetch(`${API_URL}/finances/stock-movements/${queryString}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch stock movements');
        return response.json();
    },

    /**
     * Create stock movement (in/out/adjustment)
     */
    async createMovement(data: CreateStockMovementDto): Promise<StockMovement> {
        const response = await fetch(`${API_URL}/finances/stock-movements/`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Failed to create stock movement: ${response.status} ${response.statusText} - ${errorText}`);
        }
        return response.json();
    },
};

// ============ Reports & Stats Service ============

export const financeReportService = {
    /**
     * Get financial report
     */
    async getReport(period: 'daily' | 'monthly' | 'yearly'): Promise<FinancialReport> {
        const response = await fetch(`${API_URL}/finances/reports/?period=${period}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch financial report');
        return response.json();
    },

    /**
     * Get finance dashboard stats
     */
    async getStats(): Promise<FinanceStats> {
        const response = await fetch(`${API_URL}/finances/stats/`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch finance stats');
        return response.json();
    },
};

// Export all services as a unified finance API
export const financeAPI = {
    invoices: invoiceService,
    payments: paymentService,
    treasury: treasuryService,
    expenses: expenseService,
    suppliers: supplierService,
    stock: stockService,
    reports: financeReportService,
};

export default financeAPI;
