// ============================================================
// NEXUS — Shared TypeScript Types
// ============================================================

// --- Enums (as union types for portability) ---

export type UserRole = 'EMPLOYEE' | 'IT_SUPPORT' | 'IT_ADMIN' | 'MANAGEMENT';

export type TicketPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type TicketStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'WAITING' | 'RESOLVED' | 'CLOSED';

export type AssetCategory = 'LAPTOP' | 'DESKTOP' | 'MONITOR' | 'KEYBOARD' | 'MOUSE' | 'PHONE' | 'TABLET' | 'PRINTER' | 'NETWORK' | 'OTHER';
export type AssetStatus = 'AVAILABLE' | 'ASSIGNED' | 'MAINTENANCE' | 'RETIRED';
export type AssetCondition = 'NEW' | 'GOOD' | 'FAIR' | 'POOR';

export type OnboardingType = 'ONBOARDING' | 'OFFBOARDING';
export type ProcessStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';

export type SlaBreachType = 'RESPONSE' | 'RESOLUTION';

export type NotificationType =
  | 'TICKET_ASSIGNED'
  | 'TICKET_UPDATED'
  | 'SLA_WARNING'
  | 'SLA_BREACH'
  | 'ASSET_ASSIGNED'
  | 'ONBOARDING_TASK'
  | 'SYSTEM';

export type AiConversationStatus = 'ACTIVE' | 'CLOSED' | 'TICKET_CREATED';
export type AiMessageRole = 'USER' | 'ASSISTANT';

// --- API Request Types ---

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  organizationName: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  categoryId?: string;
  priority: TicketPriority;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  categoryId?: string;
  priority?: TicketPriority;
  status?: TicketStatus;
  assigneeId?: string;
}

export interface CreateCommentRequest {
  content: string;
  isInternal?: boolean;
}

export interface CreateAssetRequest {
  name: string;
  category: AssetCategory;
  brand?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: string;
  purchaseCost?: number;
  warrantyExpiry?: string;
  location?: string;
  notes?: string;
}

export interface AssignAssetRequest {
  userId: string;
  notes?: string;
}

export interface ReturnAssetRequest {
  returnCondition: AssetCondition;
  notes?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  title?: string;
  role: UserRole;
  departmentId?: string;
  phone?: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  title?: string;
  phone?: string;
  role?: UserRole;
  departmentId?: string;
  isActive?: boolean;
}

export interface CreateSlaPolicyRequest {
  name: string;
  priority: TicketPriority;
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  businessHoursOnly?: boolean;
}

export interface StartOnboardingRequest {
  userId: string;
  type: OnboardingType;
  templateId?: string;
}

export interface AiChatRequest {
  message: string;
  conversationId?: string;
}

// --- API Response Types ---

export interface AuthResponse {
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  title: string | null;
  role: UserRole;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  department: {
    id: string;
    name: string;
  } | null;
}

export interface TicketResponse {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: { id: string; name: string } | null;
  priority: TicketPriority;
  status: TicketStatus;
  requester: { id: string; firstName: string; lastName: string; email: string; avatarUrl: string | null };
  assignee: { id: string; firstName: string; lastName: string; email: string; avatarUrl: string | null } | null;
  department: { id: string; name: string } | null;
  slaPolicy: { id: string; name: string; responseTimeMinutes: number; resolutionTimeMinutes: number } | null;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  dueResponseAt: string | null;
  dueResolutionAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { comments: number };
}

export interface AssetResponse {
  id: string;
  assetTag: string;
  name: string;
  category: AssetCategory;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  purchaseDate: string | null;
  purchaseCost: number | null;
  warrantyExpiry: string | null;
  status: AssetStatus;
  condition: AssetCondition;
  location: string | null;
  notes: string | null;
  currentAssignment?: {
    user: { id: string; firstName: string; lastName: string; email: string };
    assignedAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  resolvedTickets: number;
  pendingTickets: number;
  criticalTickets: number;
  slaCompliance: number;
  totalAssets: number;
  assignedAssets: number;
  availableAssets: number;
  activeOnboardings: number;
  avgResolutionHours: number;
}

export interface TicketAnalytics {
  byStatus: { status: string; count: number }[];
  byPriority: { priority: string; count: number }[];
  byCategory: { category: string; count: number }[];
  byMonth: { month: string; created: number; resolved: number }[];
  avgResolutionByPriority: { priority: string; avgHours: number }[];
}

export interface TeamPerformance {
  id: string;
  firstName: string;
  lastName: string;
  assignedTickets: number;
  resolvedTickets: number;
  avgResolutionHours: number;
  slaCompliance: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, string[]>;
}

export interface NotificationResponse {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

// --- Module 7: Projects, Tasks, Risks & Portfolio Types ---

export type ProjectStatus = 'ON_TRACK' | 'AT_RISK' | 'DELAYED' | 'COMPLETED' | 'ON_HOLD';
export type ProjectPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type TaskBoardStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED';
export type RiskSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type RiskProbability = 'HIGH' | 'MEDIUM' | 'LOW';
export type RiskStatus = 'OPEN' | 'MONITORING' | 'MITIGATED' | 'CLOSED';

export interface ProjectResponse {
  id: string;
  projectCode: string;
  name: string;
  description: string | null;
  client: string | null;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  targetEndDate: string;
  actualEndDate: string | null;
  department: { id: string; name: string } | null;
  manager: { id: string; firstName: string; lastName: string; email: string; avatarUrl: string | null } | null;
  members: ProjectMemberResponse[];
  _count?: { tasks: number; milestones: number; risks: number };
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMemberResponse {
  id: string;
  userId: string;
  role: string;
  allocationPercentage: number;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string | null;
    role: string;
  };
  joinedAt: string;
}

export interface ProjectTaskResponse {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: TaskBoardStatus;
  priority: ProjectPriority;
  estimatedHours: number;
  actualHours: number;
  dueDate: string | null;
  completedAt: string | null;
  assignee: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMilestoneResponse {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  dueDate: string;
  status: 'PENDING' | 'ACHIEVED' | 'MISSED';
  achievedAt: string | null;
}

export interface ProjectRiskResponse {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  severity: RiskSeverity;
  probability: RiskProbability;
  status: RiskStatus;
  mitigationStrategy: string | null;
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  createdAt: string;
}

export interface ProjectAuditResponse {
  id: string;
  projectId: string;
  action: string;
  category: string;
  oldValue: string | null;
  newValue: string | null;
  note: string | null;
  performedBy: {
    id: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export interface PortfolioStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  delayedProjects: number;
  atRiskProjects: number;
  totalBudget: number;
  totalSpent: number;
  averageProgress: number;
}

export interface EmployeeWorkload {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  departmentName: string | null;
  totalAllocationPercentage: number;
  projects: {
    projectId: string;
    projectName: string;
    projectCode: string;
    role: string;
    allocationPercentage: number;
  }[];
}
