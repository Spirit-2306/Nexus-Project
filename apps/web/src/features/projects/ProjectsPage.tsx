import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, FolderKanban, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { projectsApi, usersApi, departmentsApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';
import { formatDate } from '@/lib/utils';
import type { ProjectResponse, UserProfile } from '@nexus/shared';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toast } = useToast();

  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  // New project form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [client, setClient] = useState('');
  const [budget, setBudget] = useState('500000');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetEndDate, setTargetEndDate] = useState(
    new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]
  );
  const [priority, setPriority] = useState('HIGH');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState<any[]>([]);

  const fetchProjects = () => {
    setLoading(true);
    projectsApi
      .list({
        status: status || undefined,
        search: search || undefined,
      })
      .then((res) => {
        setProjects(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProjects();
    departmentsApi.list().then((res) => setDepartments(res.data)).catch(() => {});
  }, [status]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await projectsApi.create({
        name,
        description,
        client,
        budget: parseFloat(budget),
        startDate,
        targetEndDate,
        priority,
        departmentId: departmentId || undefined,
      });
      toast({ title: 'Project Created', description: 'Charter initialized and audit log established', type: 'success' });
      setDialogOpen(false);
      setName('');
      setDescription('');
      setClient('');
      fetchProjects();
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Failed to create project', type: 'error' });
    }
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'ON_TRACK':
        return <Badge variant="success">ON TRACK</Badge>;
      case 'AT_RISK':
        return <Badge variant="warning">AT RISK</Badge>;
      case 'DELAYED':
        return <Badge variant="danger">DELAYED</Badge>;
      case 'COMPLETED':
        return <Badge variant="secondary">COMPLETED</Badge>;
      default:
        return <Badge variant="default">{st}</Badge>;
    }
  };

  const canManage = user?.role === 'IT_ADMIN' || user?.role === 'MANAGEMENT';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">
            Project & Portfolio Management
          </h1>
          <p className="text-sm text-nexus-slate">
            Active corporate initiatives, milestone tracking, resource allocations, and deliverables ({total} total projects)
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            New Project Charter
          </Button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by project code, title, or client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchProjects()}
              className="w-full rounded-lg border border-gray-300 pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nexus-blue"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-44">
              <option value="">All Health Statuses</option>
              <option value="ON_TRACK">On Track</option>
              <option value="AT_RISK">At Risk</option>
              <option value="DELAYED">Delayed</option>
              <option value="COMPLETED">Completed</option>
            </Select>

            <Button variant="secondary" size="sm" onClick={fetchProjects}>
              Apply
            </Button>
          </div>
        </div>
      </Card>

      {/* Projects Grid / Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project ID</TableHead>
              <TableHead>Project Title</TableHead>
              <TableHead>Health Status</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Project Manager</TableHead>
              <TableHead>Budget Utilised</TableHead>
              <TableHead>Target Delivery</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-nexus-slate">
                  No projects recorded. Click "New Project Charter" to create one.
                </TableCell>
              </TableRow>
            ) : (
              projects.map((p) => (
                <TableRow
                  key={p.id}
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="cursor-pointer hover:bg-blue-50/40"
                >
                  <TableCell className="font-mono text-xs font-bold text-nexus-blue">
                    {p.projectCode}
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-gray-900">{p.name}</div>
                    {p.client && <div className="text-xs text-gray-500">Client: {p.client}</div>}
                  </TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell>
                    <div className="w-28 space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-gray-700">
                        <span>{p.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            p.status === 'AT_RISK'
                              ? 'bg-nexus-warning'
                              : p.status === 'DELAYED'
                              ? 'bg-nexus-danger'
                              : 'bg-nexus-blue'
                          }`}
                          style={{ width: `${p.progress}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-gray-600">
                    {p.department?.name || 'Enterprise Core'}
                  </TableCell>
                  <TableCell>
                    {p.manager ? (
                      <div className="flex items-center gap-2">
                        <Avatar firstName={p.manager.firstName} lastName={p.manager.lastName} size="sm" />
                        <span className="text-xs text-gray-700">
                          {p.manager.firstName} {p.manager.lastName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs font-medium text-gray-900 font-mono">
                    ₹{(p.spent / 100000).toFixed(1)}L / ₹{(p.budget / 100000).toFixed(1)}L
                  </TableCell>
                  <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                    {formatDate(p.targetEndDate)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* New Project Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>Create Project Charter</DialogTitle>
          <DialogDescription>
            Register a company initiative with deliverables, allocated budget, and target milestones.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input label="Project Name" placeholder="e.g. Enterprise CRM Development" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Client / Stakeholder" placeholder="e.g. Apex Retailers Ltd" value={client} onChange={(e) => setClient(e.target.value)} />
            <Input label="Total Budget (₹)" type="number" value={budget} onChange={(e) => setBudget(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="Target Delivery Date" type="date" value={targetEndDate} onChange={(e) => setTargetEndDate(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Priority Tier" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="CRITICAL">Critical Priority</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </Select>
            <Select label="Responsible Department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">Select Department...</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </div>
          <Textarea label="Project Scope & Objectives" placeholder="Outline deliverables, business requirements..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Establish Project</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
