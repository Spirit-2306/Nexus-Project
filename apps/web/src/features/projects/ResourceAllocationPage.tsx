import React, { useState, useEffect } from 'react';
import { Users, AlertTriangle, CheckCircle2, TrendingUp, Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { projectsApi } from '@/lib/api';
import type { EmployeeWorkload } from '@nexus/shared';

export default function ResourceAllocationPage() {
  const [workloads, setWorkloads] = useState<EmployeeWorkload[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectsApi.getWorkloads()
      .then((res) => setWorkloads(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const totalEmployees = workloads.length;
  const overAllocated = workloads.filter((w) => w.totalAllocationPercentage > 100).length;
  const fullyAllocated = workloads.filter((w) => w.totalAllocationPercentage === 100).length;
  const availableCapacity = workloads.filter((w) => w.totalAllocationPercentage < 100).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">
          Resource Allocation & Capacity Planning
        </h1>
        <p className="text-sm text-nexus-slate">
          Monitor employee working capacity across concurrent project assignments and identify staffing bottlenecks
        </p>
      </div>

      {/* Capacity Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase text-gray-500">Total Workforce</p>
          <p className="text-2xl font-bold text-nexus-navy mt-1">{totalEmployees} Staff</p>
          <p className="text-xs text-gray-500 mt-1">Active enterprise personnel</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-emerald-500">
          <p className="text-xs font-semibold uppercase text-emerald-700">Optimal (100% Utilised)</p>
          <p className="text-2xl font-bold text-nexus-navy mt-1">{fullyAllocated} Staff</p>
          <p className="text-xs text-gray-500 mt-1">Full balanced workload</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-blue-500">
          <p className="text-xs font-semibold uppercase text-nexus-blue">Available Bandwidth</p>
          <p className="text-2xl font-bold text-nexus-navy mt-1">{availableCapacity} Staff</p>
          <p className="text-xs text-gray-500 mt-1">Ready for new project assignments</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-red-500">
          <p className="text-xs font-semibold uppercase text-red-600">Over-Allocated (&gt;100%)</p>
          <p className="text-2xl font-bold text-nexus-navy mt-1">{overAllocated} Staff</p>
          <p className="text-xs text-gray-500 mt-1">At risk of burnout or delays</p>
        </Card>
      </div>

      {/* Resource Allocation Table */}
      <Card>
        <CardHeader className="pb-3 border-b border-gray-100">
          <CardTitle className="text-base">Workforce Project Capacity Matrix</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Active Projects</TableHead>
                <TableHead>Project Breakdown</TableHead>
                <TableHead>Total Capacity Utilised</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workloads.map((w) => {
                const isOver = w.totalAllocationPercentage > 100;
                const isOptimal = w.totalAllocationPercentage === 100;

                return (
                  <TableRow key={w.userId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar firstName={w.firstName} lastName={w.lastName} size="sm" />
                        <div>
                          <p className="font-semibold text-nexus-navy">{w.firstName} {w.lastName}</p>
                          <p className="text-[11px] text-gray-500">{w.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-gray-600 font-medium">
                      {w.departmentName || 'General'}
                    </TableCell>
                    <TableCell className="font-semibold text-xs">
                      {w.projects.length} Projects
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5 max-w-md">
                        {w.projects.length === 0 ? (
                          <span className="text-xs text-gray-400 italic">No assigned projects</span>
                        ) : (
                          w.projects.map((p) => (
                            <span
                              key={p.projectId}
                              className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700"
                            >
                              <span className="font-mono text-nexus-blue">{p.projectCode}:</span>
                              <span>{p.projectName.slice(0, 18)}...</span>
                              <span className="font-bold text-nexus-navy">({p.allocationPercentage}%)</span>
                            </span>
                          ))
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="w-32 space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className={isOver ? 'text-red-600' : isOptimal ? 'text-emerald-700' : 'text-nexus-blue'}>
                            {w.totalAllocationPercentage}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isOver
                                ? 'bg-red-500'
                                : isOptimal
                                ? 'bg-emerald-500'
                                : 'bg-nexus-blue'
                            }`}
                            style={{ width: `${Math.min(100, w.totalAllocationPercentage)}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {isOver ? (
                        <Badge variant="danger">OVER-ALLOCATED</Badge>
                      ) : isOptimal ? (
                        <Badge variant="success">OPTIMAL (100%)</Badge>
                      ) : (
                        <Badge variant="default">AVAILABLE ({100 - w.totalAllocationPercentage}% FREE)</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
