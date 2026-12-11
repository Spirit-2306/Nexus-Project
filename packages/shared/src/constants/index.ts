// ============================================================
// NEXUS — Shared Constants
// ============================================================

export const USER_ROLES = ['EMPLOYEE', 'IT_SUPPORT', 'IT_ADMIN', 'MANAGEMENT'] as const;

export const TICKET_PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;
export const TICKET_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'RESOLVED', 'CLOSED'] as const;

export const ASSET_CATEGORIES = [
  'LAPTOP', 'DESKTOP', 'MONITOR', 'KEYBOARD', 'MOUSE',
  'PHONE', 'TABLET', 'PRINTER', 'NETWORK', 'OTHER',
] as const;
export const ASSET_STATUSES = ['AVAILABLE', 'ASSIGNED', 'MAINTENANCE', 'RETIRED'] as const;
export const ASSET_CONDITIONS = ['NEW', 'GOOD', 'FAIR', 'POOR'] as const;

export const ONBOARDING_TYPES = ['ONBOARDING', 'OFFBOARDING'] as const;
export const PROCESS_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
export const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED'] as const;

export const SLA_BREACH_TYPES = ['RESPONSE', 'RESOLUTION'] as const;

export const NOTIFICATION_TYPES = [
  'TICKET_ASSIGNED', 'TICKET_UPDATED', 'SLA_WARNING',
  'SLA_BREACH', 'ASSET_ASSIGNED', 'ONBOARDING_TASK', 'SYSTEM',
] as const;

// --- UI Colors ---

export const PRIORITY_COLORS = {
  CRITICAL: { bg: '#FEF3F2', text: '#F04438', border: '#FECDCA' },
  HIGH:     { bg: '#FFF6ED', text: '#F79009', border: '#FEDF89' },
  MEDIUM:   { bg: '#EFF8FF', text: '#2563EB', border: '#B2DDFF' },
  LOW:      { bg: '#F0FDF4', text: '#12B76A', border: '#A6F4C5' },
} as const;

export const STATUS_COLORS = {
  OPEN:        { bg: '#EFF8FF', text: '#2563EB' },
  ASSIGNED:    { bg: '#FFF6ED', text: '#F79009' },
  IN_PROGRESS: { bg: '#FFF6ED', text: '#F79009' },
  WAITING:     { bg: '#FFFAEB', text: '#B54708' },
  RESOLVED:    { bg: '#F0FDF4', text: '#12B76A' },
  CLOSED:      { bg: '#F2F4F7', text: '#667085' },
} as const;

export const ASSET_STATUS_COLORS = {
  AVAILABLE:   { bg: '#F0FDF4', text: '#12B76A' },
  ASSIGNED:    { bg: '#EFF8FF', text: '#2563EB' },
  MAINTENANCE: { bg: '#FFF6ED', text: '#F79009' },
  RETIRED:     { bg: '#F2F4F7', text: '#667085' },
} as const;

// --- SLA Defaults (minutes) ---

export const DEFAULT_SLA_POLICIES = {
  CRITICAL: { name: 'Critical Priority SLA', responseTime: 15,  resolutionTime: 120  },
  HIGH:     { name: 'High Priority SLA',     responseTime: 30,  resolutionTime: 240  },
  MEDIUM:   { name: 'Medium Priority SLA',   responseTime: 120, resolutionTime: 480  },
  LOW:      { name: 'Low Priority SLA',      responseTime: 240, resolutionTime: 1440 },
} as const;

// --- Default Onboarding Tasks ---

export const DEFAULT_ONBOARDING_TASKS = [
  'Create employee IT profile',
  'Assign company laptop',
  'Create company email request',
  'Configure required software',
  'Grant authorised system access',
  'Complete onboarding verification',
] as const;

export const DEFAULT_OFFBOARDING_TASKS = [
  'Revoke system access',
  'Return company laptop',
  'Return additional equipment',
  'Archive company email',
  'Complete equipment inspection',
  'Close offboarding process',
] as const;

// --- Nexus Midnight Theme ---

export const THEME = {
  colors: {
    midnightNavy:  '#0F172A',
    electricBlue:  '#4F46E5',
    cloudWhite:    '#F8FAFC',
    pureWhite:     '#FFFFFF',
    successGreen:  '#10B981',
    warningAmber:  '#F59E0B',
    alertRed:      '#EF4444',
    slateGrey:     '#64748B',
  },
  fonts: {
    primary: 'Inter, system-ui, -apple-system, sans-serif',
    mono: 'JetBrains Mono, Fira Code, monospace',
  },
  layout: {
    sidebarWidth: 250,
    sidebarCollapsedWidth: 72,
    topbarHeight: 64,
    borderRadius: { card: 12, button: 8, input: 8 },
  },
} as const;

// --- Role Permissions ---

export const ROLE_PERMISSIONS = {
  EMPLOYEE: {
    tickets: ['create', 'read:own'],
    assets: ['read:own'],
    onboarding: ['read:own'],
    ai: ['use'],
    analytics: [],
    users: [],
    sla: [],
    admin: [],
  },
  IT_SUPPORT: {
    tickets: ['create', 'read:assigned', 'update:assigned', 'comment'],
    assets: ['read', 'update'],
    onboarding: ['read', 'update:task'],
    ai: ['use'],
    analytics: ['read:own'],
    users: ['read'],
    sla: ['read'],
    admin: [],
  },
  IT_ADMIN: {
    tickets: ['create', 'read', 'update', 'assign', 'delete', 'comment'],
    assets: ['create', 'read', 'update', 'assign', 'retire'],
    onboarding: ['create', 'read', 'update'],
    ai: ['use', 'manage:kb'],
    analytics: ['read'],
    users: ['create', 'read', 'update', 'deactivate'],
    sla: ['create', 'read', 'update'],
    admin: ['full'],
  },
  MANAGEMENT: {
    tickets: ['read'],
    assets: ['read'],
    onboarding: ['read'],
    ai: ['use'],
    analytics: ['read'],
    users: ['read'],
    sla: ['read'],
    admin: [],
  },
} as const;
