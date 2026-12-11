import axios from 'axios';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  UserProfile,
  CreateTicketRequest,
  UpdateTicketRequest,
  TicketResponse,
  CreateCommentRequest,
  CreateAssetRequest,
  AssignAssetRequest,
  ReturnAssetRequest,
  AssetResponse,
  CreateUserRequest,
  UpdateUserRequest,
  CreateSlaPolicyRequest,
  StartOnboardingRequest,
  AiChatRequest,
  DashboardStats,
  TicketAnalytics,
  TeamPerformance,
  PaginatedResponse,
  NotificationResponse,
  ProjectResponse,
  ProjectTaskResponse,
  ProjectRiskResponse,
  ProjectMemberResponse,
  ProjectAuditResponse,
  PortfolioStats,
  EmployeeWorkload,
} from '@nexus/shared';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach Bearer token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexus_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('nexus_access_token');
      localStorage.removeItem('nexus_refresh_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth ---
export const authApi = {
  login: (data: LoginRequest) => api.post<AuthResponse>('/auth/login', data),
  register: (data: RegisterRequest) => api.post<AuthResponse>('/auth/register', data),
  getProfile: () => api.get<UserProfile>('/auth/me'),
  refreshToken: (refreshToken: string) =>
    api.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken }),
};

// --- Tickets ---
export const ticketsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<TicketResponse>>('/tickets', { params }),
  create: (data: CreateTicketRequest) => api.post<TicketResponse>('/tickets', data),
  getById: (id: string) => api.get<TicketResponse>(`/tickets/${id}`),
  update: (id: string, data: UpdateTicketRequest) => api.patch<TicketResponse>(`/tickets/${id}`, data),
  assign: (id: string, assigneeId: string) => api.post(`/tickets/${id}/assign`, { assigneeId }),
  getComments: (id: string) =>
    api.get<{ id: string; content: string; isInternal: boolean; author: { id: string; firstName: string; lastName: string; avatarUrl: string | null }; createdAt: string }[]>(
      `/tickets/${id}/comments`
    ),
  addComment: (id: string, data: CreateCommentRequest) => api.post(`/tickets/${id}/comments`, data),
  getHistory: (id: string) =>
    api.get<{ id: string; action: string; field: string | null; oldValue: string | null; newValue: string | null; changedBy: { firstName: string; lastName: string }; createdAt: string }[]>(
      `/tickets/${id}/history`
    ),
  getStats: () => api.get<{ open: number; assigned: number; inProgress: number; resolved: number; closed: number }>('/tickets/stats'),
};

// --- Assets ---
export const assetsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<AssetResponse>>('/assets', { params }),
  create: (data: CreateAssetRequest) => api.post<AssetResponse>('/assets', data),
  getById: (id: string) => api.get<AssetResponse>(`/assets/${id}`),
  update: (id: string, data: Partial<CreateAssetRequest>) => api.patch<AssetResponse>(`/assets/${id}`, data),
  assign: (id: string, data: AssignAssetRequest) => api.post(`/assets/${id}/assign`, data),
  returnAsset: (id: string, data: ReturnAssetRequest) => api.post(`/assets/${id}/return`, data),
};

// --- Users ---
export const usersApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<UserProfile>>('/users', { params }),
  create: (data: CreateUserRequest) => api.post<UserProfile>('/users', data),
  getById: (id: string) => api.get<UserProfile>(`/users/${id}`),
  update: (id: string, data: UpdateUserRequest) => api.patch<UserProfile>(`/users/${id}`, data),
};

// --- Departments ---
export const departmentsApi = {
  list: () => api.get<{ id: string; name: string; description: string | null }[]>('/departments'),
  create: (data: { name: string; description?: string }) =>
    api.post<{ id: string; name: string }>('/departments', data),
};

// --- Onboarding ---
export const onboardingApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<{
      id: string;
      type: 'ONBOARDING' | 'OFFBOARDING';
      status: string;
      progress: number;
      user: { id: string; firstName: string; lastName: string; email: string };
      tasks: { id: string; title: string; status: string; completedAt: string | null }[];
      createdAt: string;
      updatedAt: string;
    }>>('/onboarding', { params }),
  create: (data: StartOnboardingRequest) => api.post('/onboarding', data),
  updateTask: (processId: string, taskId: string, status: string) =>
    api.patch(`/onboarding/${processId}/tasks/${taskId}`, { status }),
  getTemplates: () =>
    api.get<{ id: string; name: string; type: string; tasks: string[] }[]>('/onboarding/templates'),
};

// --- SLA ---
export const slaApi = {
  listPolicies: () =>
    api.get<{ id: string; name: string; priority: string; responseTimeMinutes: number; resolutionTimeMinutes: number; businessHoursOnly: boolean; isActive: boolean }[]>(
      '/sla/policies'
    ),
  createPolicy: (data: CreateSlaPolicyRequest) => api.post('/sla/policies', data),
  updatePolicy: (id: string, data: Partial<CreateSlaPolicyRequest & { isActive: boolean }>) =>
    api.patch(`/sla/policies/${id}`, data),
  getBreaches: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<{
      id: string;
      ticket: { id: string; ticketNumber: string; title: string };
      breachType: string;
      breachedAt: string;
      escalatedTo: { firstName: string; lastName: string } | null;
    }>>('/sla/breaches', { params }),
};

// --- AI ---
export const aiApi = {
  chat: (data: AiChatRequest) =>
    api.post<{ message: string; conversationId: string; suggestTicket?: boolean }>('/ai/chat', data),
  getConversations: () =>
    api.get<{ id: string; title: string; status: string; createdAt: string }[]>('/ai/conversations'),
  getConversation: (id: string) =>
    api.get<{
      id: string;
      messages: { id: string; role: string; content: string; createdAt: string }[];
    }>(`/ai/conversations/${id}`),
  createTicketFromChat: (conversationId: string) =>
    api.post<TicketResponse>(`/ai/conversations/${conversationId}/create-ticket`),
};

// --- Analytics ---
export const analyticsApi = {
  overview: () => api.get<DashboardStats>('/analytics/overview'),
  ticketAnalytics: () => api.get<TicketAnalytics>('/analytics/tickets'),
  slaCompliance: () =>
    api.get<{ current: number; trend: { month: string; compliance: number }[] }>('/analytics/sla'),
  assetUtilization: () =>
    api.get<{ total: number; assigned: number; available: number; maintenance: number; retired: number; byCategory: { category: string; count: number }[] }>(
      '/analytics/assets'
    ),
  teamPerformance: () => api.get<TeamPerformance[]>('/analytics/team'),
};

// --- Notifications ---
export const notificationsApi = {
  list: () => api.get<NotificationResponse[]>('/notifications'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};

// --- Categories ---
export const categoriesApi = {
  list: () => api.get<{ id: string; name: string; description: string | null }[]>('/categories'),
};

// --- Projects & Portfolio ---
export const projectsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<PaginatedResponse<ProjectResponse>>('/projects', { params }),
  getById: (id: string) => api.get<ProjectResponse & {
    tasks: ProjectTaskResponse[];
    milestones: any[];
    risks: ProjectRiskResponse[];
    auditLogs: ProjectAuditResponse[];
  }>(`/projects/${id}`),
  create: (data: any) => api.post<ProjectResponse>('/projects', data),
  update: (id: string, data: any) => api.patch<ProjectResponse>(`/projects/${id}`, data),
  addTask: (projectId: string, data: any) => api.post<ProjectTaskResponse>(`/projects/${projectId}/tasks`, data),
  updateTask: (projectId: string, taskId: string, data: any) =>
    api.patch<ProjectTaskResponse>(`/projects/${projectId}/tasks/${taskId}`, data),
  addRisk: (projectId: string, data: any) => api.post<ProjectRiskResponse>(`/projects/${projectId}/risks`, data),
  updateRisk: (projectId: string, riskId: string, data: any) =>
    api.patch<ProjectRiskResponse>(`/projects/${projectId}/risks/${riskId}`, data),
  addMember: (projectId: string, data: any) => api.post(`/projects/${projectId}/members`, data),
  getPortfolioStats: () => api.get<PortfolioStats>('/projects/portfolio/stats'),
  getWorkloads: () => api.get<EmployeeWorkload[]>('/projects/workloads'),
};

export default api;
