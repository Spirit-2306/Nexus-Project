import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Clock,
  IndianRupee,
  Activity,
  Layers,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { projectsApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { PortfolioStats, ProjectResponse } from '@nexus/shared';

export default function PortfolioDashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<PortfolioStats | null>(null);
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      projectsApi.getPortfolioStats(),
      projectsApi.list({ pageSize: 20 }),
    ])
      .then(([statsRes, projectsRes]) => {
        setStats(statsRes.data);
        setProjects(projectsRes.data.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const chartData = [
    { name: 'Active', count: stats?.activeProjects || 0 },
    { name: 'At Risk', count: stats?.atRiskProjects || 0 },
    { name: 'Delayed', count: stats?.delayedProjects || 0 },
    { name: 'Completed', count: stats?.completedProjects || 0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">
            Company-wide Project Portfolio
          </h1>
          <p className="text-sm text-nexus-slate">
            Executive visibility across all enterprise software initiatives, budgets, milestones, and operational delivery
          </p>
        </div>
        <Button onClick={() => navigate('/projects')} className="gap-2">
          <FolderKanban className="h-4 w-4" />
          View All Projects
        </Button>
      </div>

      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-xs font-semibold uppercase text-gray-500">Active Initiatives</span>
          <p className="text-3xl font-extrabold text-nexus-navy mt-1">{stats?.activeProjects || 0}</p>
          <p className="text-xs text-nexus-blue mt-1 font-semibold">{stats?.totalProjects || 0} Total in portfolio</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-amber-500">
          <span className="text-xs font-semibold uppercase text-amber-700">Projects At Risk</span>
          <p className="text-3xl font-extrabold text-nexus-navy mt-1">{stats?.atRiskProjects || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Requires management intervention</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-blue-500">
          <span className="text-xs font-semibold uppercase text-nexus-blue">Total Portfolio Budget</span>
          <p className="text-3xl font-extrabold text-nexus-navy mt-1">
            ₹{((stats?.totalBudget || 0) / 100000).toFixed(1)}L
          </p>
          <p className="text-xs text-gray-500 mt-1">
            ₹{((stats?.totalSpent || 0) / 100000).toFixed(1)}L utilised
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-emerald-500">
          <span className="text-xs font-semibold uppercase text-emerald-700">Portfolio Delivery Rate</span>
          <p className="text-3xl font-extrabold text-nexus-navy mt-1">{stats?.averageProgress || 0}%</p>
          <p className="text-xs text-gray-500 mt-1">Average milestone completion</p>
        </Card>
      </div>

      {/* Charts & Portfolio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Portfolio Health Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Ongoing Enterprise Initiatives</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Project Title</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Target Delivery</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((p) => (
                  <TableRow
                    key={p.id}
                    onClick={() => navigate(`/projects/${p.id}`)}
                    className="cursor-pointer hover:bg-blue-50/40"
                  >
                    <TableCell className="font-mono text-xs font-bold text-nexus-blue">
                      {p.projectCode}
                    </TableCell>
                    <TableCell className="font-semibold text-gray-900">{p.name}</TableCell>
                    <TableCell>
                      <Badge variant={p.status === 'ON_TRACK' ? 'success' : 'warning'}>
                        {p.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold">{p.progress}%</span>
                        <div className="h-1.5 w-16 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-nexus-blue" style={{ width: `${p.progress}%` }} />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                      {formatDate(p.targetEndDate)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
