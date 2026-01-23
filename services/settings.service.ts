// services/settings.service.ts
import api from '@/lib/api';

export interface AppSetting {
    id: number;
    key: string;
    value: any;
    display_value: any;
    value_type: 'string' | 'boolean' | 'integer' | 'json' | 'enum';
    scope: 'global' | 'role' | 'user';
    role?: string;
    category: string;
    access_level: 'admin' | 'admin_doctor' | 'all';
    is_sensitive: boolean;
    description: string;
    description_fr: string;
    min_value?: number;
    max_value?: number;
    enum_options?: string[];
    updated_by_username?: string;
    updated_at: string;
    created_at: string;
}

export interface SettingCategory {
    value: string;
    label: string;
    count: number;
}

export interface ModuleStatus {
    enabled: boolean;
    key: string;
    description: string;
}

export interface SettingChangeLog {
    id: number;
    setting_key: string;
    old_value: any;
    new_value: any;
    changed_by: string;
    changed_at: string;
    ip_address: string;
}

class SettingsService {
    /**
     * Get all settings (filtered by user permissions)
     */
    async getAll(category?: string): Promise<AppSetting[]> {
        const params = category ? { category } : {};
        const response = await api.get('/api/settings/', { params });
        return response.data.results || response.data;
    }

    /**
     * Get a single setting by ID
     */
    async getById(id: number): Promise<AppSetting> {
        const response = await api.get(`/api/settings/${id}/`);
        return response.data;
    }

    /**
     * Get a setting by key name
     */
    async getByKey(key: string): Promise<AppSetting> {
        const response = await api.get('/api/settings/by_key/', { params: { key } });
        return response.data;
    }

    /**
     * Update a setting value
     */
    async update(id: number, value: any): Promise<AppSetting> {
        const response = await api.patch(`/api/settings/${id}/`, { value });
        return response.data;
    }

    /**
     * Bulk update multiple settings
     */
    async bulkUpdate(settings: { key: string; value: any }[]): Promise<{
        updated: string[];
        errors: { key: string; error: string }[];
    }> {
        const response = await api.post('/api/settings/bulk_update/', { settings });
        return response.data;
    }

    /**
     * Get list of available categories
     */
    async getCategories(): Promise<SettingCategory[]> {
        const response = await api.get('/api/settings/categories/');
        return response.data;
    }

    /**
     * Get module toggle statuses
     */
    async getModules(): Promise<Record<string, ModuleStatus>> {
        const response = await api.get('/api/settings/modules/');
        return response.data;
    }

    /**
     * Get settings change audit log
     */
    async getAuditLog(): Promise<SettingChangeLog[]> {
        const response = await api.get('/api/settings/audit_log/');
        return response.data;
    }

    /**
     * Group settings by category for UI rendering
     */
    groupByCategory(settings: AppSetting[]): Record<string, AppSetting[]> {
        return settings.reduce((acc, setting) => {
            const category = setting.category;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(setting);
            return acc;
        }, {} as Record<string, AppSetting[]>);
    }
}

export const settingsService = new SettingsService();
export default settingsService;
