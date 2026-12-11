import React, { useState, useEffect } from 'react';
import { Bell, Search, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import { notificationsApi } from '@/lib/api';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export function Topbar() {
  const { user } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationsApi.list()
      .then((res) => {
        const unread = res.data.filter((n) => !n.isRead).length;
        setUnreadCount(unread);
      })
      .catch(() => {});
  }, []);

  return (
    <header className="fixed top-0 right-0 left-64 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-8 shadow-sm">
      {/* Search Bar */}
      <div className="flex items-center w-96">
        <div className="relative w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search tickets, assets, knowledge base... (Press '/' to focus)"
            className="w-full rounded-lg border border-gray-200 bg-gray-50/50 pl-9 pr-4 py-1.5 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-nexus-blue focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {user?.organization && (
          <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 border border-blue-100">
            <ShieldCheck className="h-4 w-4 text-nexus-blue" />
            <span className="text-xs font-semibold text-nexus-blue">
              {user.organization.name}
            </span>
          </div>
        )}

        {/* Notifications */}
        <div className="relative">
          <button className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-nexus-danger opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-nexus-danger" />
              </span>
            )}
          </button>
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-gray-200" />

        {/* User preview */}
        {user && (
          <div className="flex items-center gap-3">
            <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
            <div className="text-left text-sm">
              <p className="font-semibold text-nexus-navy leading-none">
                {user.firstName} {user.lastName}
              </p>
              <span className="text-[11px] text-gray-500">{user.email}</span>
            </div>
            <Badge variant="default" className="text-[10px]">
              {user.role}
            </Badge>
          </div>
        )}
      </div>
    </header>
  );
}
