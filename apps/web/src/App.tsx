import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from '@/components/ui/toast';

// Lazy-loaded pages
const LoginPage = React.lazy(() => import('@/features/auth/LoginPage'));
const RegisterPage = React.lazy(() => import('@/features/auth/RegisterPage'));
const DashboardPage = React.lazy(() => import('@/features/dashboard/DashboardPage'));
const TicketsPage = React.lazy(() => import('@/features/tickets/TicketsPage'));
const TicketDetailPage = React.lazy(() => import('@/features/tickets/TicketDetailPage'));
const AssetsPage = React.lazy(() => import('@/features/assets/AssetsPage'));
const OnboardingPage = React.lazy(() => import('@/features/onboarding/OnboardingPage'));
const SlaPage = React.lazy(() => import('@/features/sla/SlaPage'));
const AiAssistantPage = React.lazy(() => import('@/features/ai-assistant/AiAssistantPage'));
const AnalyticsPage = React.lazy(() => import('@/features/analytics/AnalyticsPage'));
const UsersPage = React.lazy(() => import('@/features/users/UsersPage'));
const SettingsPage = React.lazy(() => import('@/features/settings/SettingsPage'));

// New Project & Resource Management Pages
const ProjectsPage = React.lazy(() => import('@/features/projects/ProjectsPage'));
const ProjectDetailPage = React.lazy(() => import('@/features/projects/ProjectDetailPage'));
const ResourceAllocationPage = React.lazy(() => import('@/features/projects/ResourceAllocationPage'));
const PortfolioDashboardPage = React.lazy(() => import('@/features/projects/PortfolioDashboardPage'));

// Layouts
const AppLayout = React.lazy(() => import('@/layouts/AppLayout'));

function LoadingSpinner() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-nexus-cloud">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-nexus-blue border-t-transparent" />
        <p className="text-sm text-nexus-slate">Loading NEXUS Workspace...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/portfolio" element={<PortfolioDashboardPage />} />
            
            {/* Project Management */}
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/resources" element={<ResourceAllocationPage />} />

            {/* IT Service Desk */}
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/tickets/:id" element={<TicketDetailPage />} />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/sla" element={<SlaPage />} />
            <Route path="/ai-assistant" element={<AiAssistantPage />} />

            {/* Governance & Admin */}
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </ToastProvider>
  );
}

export default App;
