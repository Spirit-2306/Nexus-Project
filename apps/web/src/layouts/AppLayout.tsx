import React, { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useAuthStore } from '@/stores/auth.store';

export default function AppLayout() {
  const { isAuthenticated, loadUser, isLoading } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('nexus_access_token')) {
      navigate('/login');
    } else {
      loadUser().catch(() => {
        navigate('/login');
      });
    }
  }, [loadUser, navigate]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-nexus-cloud">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-nexus-blue border-t-transparent" />
          <p className="text-sm font-medium text-nexus-slate">Authenticating with NEXUS Cloud...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-nexus-cloud font-sans antialiased text-gray-900">
      <Sidebar />
      <div className="pl-64">
        <Topbar />
        <main className="pt-16 min-h-[calc(100vh-4rem)] p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
