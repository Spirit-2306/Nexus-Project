import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Ticket,
  Monitor,
  Users,
  UserPlus,
  Clock,
  Bot,
  BarChart3,
  Settings,
  FolderKanban,
  UserCheck,
  LogOut,
} from 'lucide-react';
import { NexusLogo } from '@/components/NexusLogo';
import { useAuthStore } from '@/stores/auth.store';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const { user, logout } = useAuthStore();

  const navigation = [
    {
      group: 'EXECUTIVE OVERVIEW',
      items: [
        { name: 'Operations Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Project Portfolio Hub', href: '/portfolio', icon: Briefcase },
      ],
    },
    {
      group: 'PROJECT OPERATIONS',
      items: [
        { name: 'Projects & Charters', href: '/projects', icon: FolderKanban },
        { name: 'Resource Allocation', href: '/resources', icon: Users, roles: ['IT_ADMIN', 'MANAGEMENT', 'IT_SUPPORT'] },
      ],
    },
    {
      group: 'IT SERVICE DESK',
      items: [
        { name: 'Helpdesk & Tickets', href: '/tickets', icon: Ticket },
        { name: 'IT Hardware Assets', href: '/assets', icon: Monitor },
        { name: 'Onboarding Logistics', href: '/onboarding', icon: UserPlus },
        { name: 'AI Support Assistant', href: '/ai-assistant', icon: Bot },
        { name: 'SLA Policies', href: '/sla', icon: Clock, roles: ['IT_ADMIN', 'IT_SUPPORT', 'MANAGEMENT'] },
      ],
    },
    {
      group: 'GOVERNANCE & ADMIN',
      items: [
        { name: 'Executive Analytics', href: '/analytics', icon: BarChart3, roles: ['IT_ADMIN', 'MANAGEMENT'] },
        { name: 'Employee Directory', href: '/users', icon: UserCheck, roles: ['IT_ADMIN', 'MANAGEMENT'] },
        { name: 'System Settings', href: '/settings', icon: Settings },
      ],
    },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-nexus-navy text-white shadow-xl">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-white/10">
        <NexusLogo size="md" theme="dark" showTagline />
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {navigation.map((section) => {
          const visibleItems = section.items.filter(
            (item) => !item.roles || (user && item.roles.includes(user.role))
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.group} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-nexus-slate">
                {section.group}
              </p>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-all',
                        isActive
                          ? 'bg-nexus-blue text-white shadow-md shadow-blue-600/30 font-semibold'
                          : 'text-gray-300 hover:bg-white/10 hover:text-white'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* User Info Footer */}
      {user && (
        <div className="border-t border-white/10 p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
              <div className="truncate">
                <p className="truncate text-xs font-semibold text-white">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-nexus-slate">
                  {user.role.replace('_', ' ')}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="rounded-lg p-1.5 text-nexus-slate hover:bg-white/10 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
