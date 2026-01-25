// types/finance.types.ts
// TypeScript types for MediCare Hub Finances module

// ============ Enums ============

export type InvoiceStatus = 'pending' | 'paid' | 'partial' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'check';
export type TreasuryTransactionType = 'income' | 'expense';
export type ExpenseCategory = 'supplies' | 'salary' | 'rent' | 'utilities' | 'equipment' | 'maintenance' | 'other';
export type SupplierType = 'medical_equipment' | 'pharmaceutical' | 'bank' | 'insurance' | 'other';
export type StockType = 'medication' | 'equipment' | 'consumable';
export type StockMovementType = 'in' | 'out' | 'adjustment';

// ============ Base Interfaces ============

export interface BaseEntity {
    id: number;
    created_at: string;
    updated_at: string;
}

// ============ Invoice Types ============

export interface Invoice extends BaseEntity {
    invoice_number: string;
    patient: number;
    patient_name: string;
    consultation: number | null;
    doctor: number;
    doctor_name: string;
    amount: number | string;
    amount_paid: number | string;
    remaining_amount: number | string;
    status: InvoiceStatus;
    status_display: string;
    due_date: string | null;
    description: string;
    is_cancelled: boolean;
    cancelled_reason: string;
    cancelled_at: string | null;
    payments: PaymentListItem[];
}

export interface InvoiceListItem {
    id: number;
    invoice_number: string;
    patient_name: string;
    doctor_name: string;
    amount: number | string;
    amount_paid: number | string;
    remaining_amount: number | string;
    status: InvoiceStatus;
    status_display: string;
    created_at: string;
}

export interface InvoiceFilters {
    status?: InvoiceStatus;
    doctor?: number;
    patient?: number;
    date_from?: string;
    date_to?: string;
}

export interface CreateInvoiceDto {
    patient: number;
    doctor: number;
    amount: number | string;
    due_date?: string;
    description?: string;
    status?: InvoiceStatus;
}

// ============ Payment Types ============

export interface Payment extends BaseEntity {
    invoice: number;
    invoice_number: string;
    amount: number | string;
    payment_method: PaymentMethod;
    payment_method_display: string;
    processed_by: number;
    processed_by_name: string;
    reference: string;
    notes: string;
    is_cancelled: boolean;
    cancelled_reason: string;
    cancelled_at: string | null;
}

export interface PaymentListItem {
    id: number;
    invoice_number: string;
    amount: number | string;
    payment_method: PaymentMethod;
    payment_method_display: string;
    processed_by_name: string;
    reference: string;
    created_at: string;
    is_cancelled: boolean;
}

export interface CreatePaymentDto {
    invoice: number;
    amount: number | string;
    payment_method: PaymentMethod;
    reference?: string;
    notes?: string;
}

// ============ Treasury Types ============

export interface Treasury {
    id: number;
    balance: number | string;
    last_updated: string;
    recent_transactions: TreasuryTransaction[];
}

export interface TreasuryTransaction extends BaseEntity {
    type: TreasuryTransactionType;
    type_display: string;
    amount: number | string;
    description: string;
    balance_after: number | string;
    related_payment: number | null;
    related_expense: number | null;
}

export interface TreasuryTransactionFilters {
    type?: TreasuryTransactionType;
    date_from?: string;
    date_to?: string;
}

// ============ Expense Types ============

export interface Expense extends BaseEntity {
    category: ExpenseCategory;
    category_display: string;
    amount: number | string;
    description: string;
    expense_date: string;
    supplier: number | null;
    supplier_name: string | null;
    recorded_by: number;
    recorded_by_name: string;
    receipt: string | null;
    is_cancelled: boolean;
}

export interface CreateExpenseDto {
    category: ExpenseCategory;
    amount: number | string;
    description: string;
    expense_date: string;
    supplier?: number;
    receipt?: File;
}

export interface ExpenseFilters {
    category?: ExpenseCategory;
    date_from?: string;
    date_to?: string;
}

// ============ Supplier Types ============

export interface Supplier extends BaseEntity {
    name: string;
    type: SupplierType;
    type_display: string;
    email: string;
    phone: string;
    address: string;
    contract_start: string | null;
    contract_end: string | null;
    reliability_score: number;
    notes: string;
    is_active: boolean;
}

export interface SupplierListItem {
    id: number;
    name: string;
    type: SupplierType;
    type_display: string;
    reliability_score: number;
    is_active: boolean;
}

export interface CreateSupplierDto {
    name: string;
    type: SupplierType;
    email?: string;
    phone?: string;
    address?: string;
    contract_start?: string;
    contract_end?: string;
    reliability_score?: number;
    notes?: string;
}

// ============ Stock Types ============

export interface Stock extends BaseEntity {
    name: string;
    type: StockType;
    type_display: string;
    quantity: number;
    unit: string;
    alert_threshold: number;
    unit_price: number | string;
    supplier: number | null;
    supplier_name: string | null;
    expiration_date: string | null;
    last_restocked: string | null;
    is_active: boolean;
    is_low_stock: boolean;
    total_value: number | string;
}

export interface CreateStockDto {
    name: string;
    type: StockType;
    quantity?: number;
    unit?: string;
    alert_threshold?: number;
    unit_price: number | string;
    supplier?: number;
    expiration_date?: string;
}

export interface StockMovement extends BaseEntity {
    stock: number;
    stock_name: string;
    type: StockMovementType;
    type_display: string;
    quantity: number;
    quantity_after: number;
    reason: string;
    recorded_by: number;
    recorded_by_name: string;
}

export interface CreateStockMovementDto {
    stock: number;
    type: StockMovementType;
    quantity: number;
    reason?: string;
}

// ============ Report Types ============

export interface FinancialReport {
    period: 'daily' | 'monthly' | 'yearly';
    start_date: string;
    end_date: string;
    total_revenue: number | string;
    total_expenses: number | string;
    net_profit: number | string;
    invoice_count: number;
    payment_count: number;
    payment_breakdown: Record<string, string>;
    expense_breakdown: Record<string, string>;
}

export interface FinanceStats {
    today_revenue: number | string;
    today_payment_count: number;
    month_revenue: number | string;
    month_payment_count: number;
    pending_amount: number | string;
    pending_invoice_count: number;
    treasury_balance: number | string;
}

// ============ Paginated Response ============

export interface PaginatedResponse<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}
