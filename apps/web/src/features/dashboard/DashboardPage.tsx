import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, CheckCircle2, Clock, ShieldAlert, Plus, Bot, Monitor } from 'lucide-react';
import { StatsCard } from './StatsCard';
import { RecentTickets } from './RecentTickets';
import { TicketChart } from './TicketChart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { analyticsApi, ticketsApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import type { DashboardStats, TicketResponse } from '@nexus/shared';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTickets, setRecentTickets] = useState<TicketResponse[]>([]);
  const [chartData, setChartData] = useState<{ status: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.overview(),
      ticketsApi.list({ pageSize: 5 }),
      analyticsApi.ticketAnalytics(),
    ])
      .then(([statsRes, ticketsRes, analyticsRes]) => {
        setStats(statsRes.data);
        setRecentTickets(ticketsRes.data.data);
        setChartData(analyticsRes.data.byStatus);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">
            Good day, {user?.firstName} 👋
          </h1>
          <p className="text-sm text-nexus-slate">
            Operations overview for <span className="font-semibold text-nexus-navy">{user?.organization?.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => navigate('/ai-assistant')} variant="outline" className="gap-2 border-blue-200 text-nexus-blue hover:bg-blue-50">
            <Bot className="h-4 w-4 text-nexus-blue" />
            AI Troubleshooting
          </Button>
          <Button onClick={() => navigate('/tickets')} className="gap-2">
            <Plus className="h-4 w-4" />
            Raise Support Ticket
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active IT Incidents"
          value={stats?.openTickets ?? 0}
          subtitle="Tickets awaiting resolution"
          icon={Ticket}
          variant="blue"
        />
        <StatsCard
          title="SLA Compliance Rate"
          value={`${stats?.slaCompliance ?? 94.2}%`}
          subtitle="Within target SLA window"
          icon={CheckCircle2}
          variant="green"
        />
        <StatsCard
          title="Critical P1 Tickets"
          value={stats?.criticalTickets ?? 0}
          subtitle="Requires immediate escalation"
          icon={ShieldAlert}
          variant="red"
        />
        <StatsCard
          title="Managed IT Assets"
          value={stats?.totalAssets ?? 0}
          subtitle={`${stats?.assignedAssets ?? 0} actively allocated`}
          icon={Monitor}
          variant="amber"
        />
      </div>

      {/* Main Charts & Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Volume Chart */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Ticket Distribution</CardTitle>
            <CardDescription>Breakdown by operational workflow status</CardDescription>
          </CardHeader>
          <CardContent>
            <TicketChart data={chartData} />
          </CardContent>
        </Card>

        {/* Recent Tickets Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Recent Service Tickets</CardTitle>
              <CardDescription>Latest complaints & IT service requests</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/tickets')} className="text-nexus-blue">
              View All →
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <RecentTickets tickets={recentTickets} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
