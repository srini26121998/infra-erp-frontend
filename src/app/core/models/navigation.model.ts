export interface NavItem {
    title: string;
    icon?: string;
    route?: string;
    exactMatch?: boolean;
    children?: NavItem[];
    badge?: {
        text: string;
        variant: 'primary' | 'success' | 'warning' | 'danger' | 'info';
    };
    permissions?: string[];
    isHeader?: boolean;
}

export interface NavGroup {
    groupTitle: string;
    items: NavItem[];
}

export type UserRole = 'admin' | 'employee' | 'hr' | 'manager' | 'super-admin' | 'company' | 'helpdesk' | 'all';
