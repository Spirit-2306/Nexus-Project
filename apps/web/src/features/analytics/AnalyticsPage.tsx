import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { analyticsApi } from '@/lib/api';
import type { DashboardStats, TicketAnalytics, TeamPerformance } from '@nexus/shared';

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [ticketData, setTicketData] = useState<TicketAnalytics | null>(null);
  const [team, setTeam] = useState<TeamPerformance[]>([]);

  useEffect(() => {
    Promise.all([
      analyticsApi.overview(),
      analyticsApi.ticketAnalytics(),
      analyticsApi.teamPerformance(),
    ]).then(([sRes, tRes, teamRes]) => {
      setStats(sRes.data);
      setTicketData(tRes.data);
      setTeam(teamRes.data);
    }).catch((err) => console.error(err));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">Executive Operations Analytics</h1>
        <p className="text-sm text-nexus-slate">
          Departmental throughput, SLA compliance trajectories, and IT team performance metrics
        </p>
      </div>

      {/* Monthly Created vs Resolved Tickets LineChart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Ticket Volume (Created vs Resolved)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ticketData?.byMonth || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="created" stroke="#F79009" strokeWidth={2.5} name="Created" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="resolved" stroke="#12B76A" strokeWidth={2.5} name="Resolved" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tickets by Category BarChart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Incident Frequency by IT Category</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketData?.byCategory || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" stroke="#64748B" fontSize={11} />
                <YAxis dataKey="category" type="category" stroke="#64748B" fontSize={10} width={90} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* IT Support Team Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Support Technician Productivity & SLA Matrix</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Technician Name</TableHead>
                <TableHead>Assigned Tickets</TableHead>
                <TableHead>Resolved</TableHead>
                <TableHead>Avg Resolution Time</TableHead>
                <TableHead>SLA Compliance Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-semibold text-nexus-navy">
                    {m.firstName} {m.lastName}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{m.assignedTickets}</TableCell>
                  <TableCell className="font-mono text-sm text-emerald-600 font-semibold">{m.resolvedTickets}</TableCell>
                  <TableCell className="text-sm">{m.avgResolutionHours} hours</TableCell>
                  <TableCell className="font-semibold text-nexus-blue">{m.slaCompliance}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
