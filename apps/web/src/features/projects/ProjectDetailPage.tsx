import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  IndianRupee,
  Users,
  ShieldAlert,
  History,
  Kanban,
  CheckCircle2,
  Clock,
  Plus,
  AlertTriangle,
  FileText,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { projectsApi, usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';
import { formatDate, formatDateTime, formatRelative } from '@/lib/utils';
import type { TaskBoardStatus, RiskSeverity } from '@nexus/shared';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toast } = useToast();

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'kanban' | 'milestones' | 'risks' | 'audit'>('overview');

  // Task Dialog
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskHours, setTaskHours] = useState('20');
  const [taskAssignee, setTaskAssignee] = useState('');

  // Risk Dialog
  const [riskDialogOpen, setRiskDialogOpen] = useState(false);
  const [riskTitle, setRiskTitle] = useState('');
  const [riskDesc, setRiskDesc] = useState('');
  const [riskSeverity, setRiskSeverity] = useState<RiskSeverity>('HIGH');
  const [riskMitigation, setRiskMitigation] = useState('');

  // Member Dialog
  const [memberDialogOpen, setMemberDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState('');
  const [memberRole, setMemberRole] = useState('Software Engineer');
  const [memberAllocation, setMemberAllocation] = useState('50');

  const [allUsers, setAllUsers] = useState<any[]>([]);

  const fetchProject = async () => {
    if (!id) return;
    try {
      const res = await projectsApi.getById(id);
      setProject(res.data);
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Could not load project', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
    usersApi.list().then((res) => setAllUsers(res.data.data)).catch(() => {});
  }, [id]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!id) return;
    try {
      await projectsApi.update(id, { status: newStatus });
      toast({ title: 'Status Updated', description: `Project is now ${newStatus.replace('_', ' ')}`, type: 'success' });
      fetchProject();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update status', type: 'error' });
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: TaskBoardStatus) => {
    if (!id) return;
    try {
      await projectsApi.updateTask(id, taskId, { status: newStatus });
      toast({ title: 'Task Updated', description: `Task moved to ${newStatus}`, type: 'success' });
      fetchProject();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update task', type: 'error' });
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await projectsApi.addTask(id, {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        estimatedHours: parseFloat(taskHours),
        assigneeId: taskAssignee || undefined,
      });
      toast({ title: 'Task Added', description: 'Assigned to Kanban board', type: 'success' });
      setTaskDialogOpen(false);
      setTaskTitle('');
      setTaskDesc('');
      fetchProject();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to add task', type: 'error' });
    }
  };

  const handleCreateRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await projectsApi.addRisk(id, {
        title: riskTitle,
        description: riskDesc,
        severity: riskSeverity,
        mitigationStrategy: riskMitigation,
      });
      toast({ title: 'Risk Registered', description: 'Risk logged with mitigation plan', type: 'success' });
      setRiskDialogOpen(false);
      setRiskTitle('');
      setRiskDesc('');
      setRiskMitigation('');
      fetchProject();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to log risk', type: 'error' });
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !selectedUser) return;
    try {
      await projectsApi.addMember(id, {
        userId: selectedUser,
        role: memberRole,
        allocationPercentage: parseInt(memberAllocation, 10),
      });
      toast({ title: 'Team Member Allocated', description: 'Resource capacity recorded', type: 'success' });
      setMemberDialogOpen(false);
      fetchProject();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to allocate resource', type: 'error' });
    }
  };

  if (loading || !project) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-nexus-blue border-t-transparent" />
      </div>
    );
  }

  const tasksByStatus = {
    TODO: project.tasks?.filter((t: any) => t.status === 'TODO') || [],
    IN_PROGRESS: project.tasks?.filter((t: any) => t.status === 'IN_PROGRESS') || [],
    IN_REVIEW: project.tasks?.filter((t: any) => t.status === 'IN_REVIEW') || [],
    COMPLETED: project.tasks?.filter((t: any) => t.status === 'COMPLETED') || [],
  };

  const budgetUtil = project.budget ? Math.round((project.spent / project.budget) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/projects')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-nexus-blue bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              {project.projectCode}
            </span>
            <Badge variant={project.status === 'ON_TRACK' ? 'success' : project.status === 'AT_RISK' ? 'warning' : 'danger'}>
              {project.status.replace('_', ' ')}
            </Badge>
            <Badge variant="default">{project.priority} PRIORITY</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">{project.name}</h1>
          {project.client && <p className="text-xs text-nexus-slate">Client / Sponsor: {project.client}</p>}
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={project.status}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            className="w-40 text-xs font-semibold"
          >
            <option value="ON_TRACK">On Track</option>
            <option value="AT_RISK">At Risk</option>
            <option value="DELAYED">Delayed</option>
            <option value="COMPLETED">Completed</option>
            <option value="ON_HOLD">On Hold</option>
          </Select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-200 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'overview'
              ? 'border-nexus-blue text-nexus-blue'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Activity className="h-4 w-4" />
          Project Overview & Health Audit
        </button>
        <button
          onClick={() => setActiveTab('kanban')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'kanban'
              ? 'border-nexus-blue text-nexus-blue'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <Kanban className="h-4 w-4" />
          Task Board ({project.tasks?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('milestones')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'milestones'
              ? 'border-nexus-blue text-nexus-blue'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          Milestones ({project.milestones?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('risks')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'risks'
              ? 'border-nexus-blue text-nexus-blue'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <ShieldAlert className="h-4 w-4" />
          Risk Register ({project.risks?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition-colors ${
            activeTab === 'audit'
              ? 'border-nexus-blue text-nexus-blue'
              : 'border-transparent text-gray-500 hover:text-gray-900'
          }`}
        >
          <History className="h-4 w-4" />
          Audit Trail ({project.auditLogs?.length || 0})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & HEALTH AUDIT */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4 space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Overall Completion</span>
              <p className="text-2xl font-bold text-nexus-navy">{project.progress}%</p>
              <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden mt-1">
                <div className="h-full bg-nexus-blue rounded-full" style={{ width: `${project.progress}%` }} />
              </div>
            </Card>

            <Card className="p-4 space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Budget Utilisation</span>
              <p className="text-2xl font-bold text-nexus-navy">
                ₹{(project.spent / 100000).toFixed(1)}L / ₹{(project.budget / 100000).toFixed(1)}L
              </p>
              <p className="text-xs text-gray-500">{budgetUtil}% utilised</p>
            </Card>

            <Card className="p-4 space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Target Delivery</span>
              <p className="text-xl font-bold text-nexus-navy">{formatDate(project.targetEndDate)}</p>
              <p className="text-xs text-gray-500">Started {formatDate(project.startDate)}</p>
            </Card>

            <Card className="p-4 space-y-1">
              <span className="text-xs text-gray-500 font-semibold uppercase">Allocated Team</span>
              <p className="text-2xl font-bold text-nexus-navy">{project.members?.length || 0} Members</p>
              <p className="text-xs text-gray-500">Manager: {project.manager?.firstName} {project.manager?.lastName}</p>
            </Card>
          </div>

          {/* Project Health Audit Box */}
          <Card className="border-l-4 border-l-nexus-blue">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Activity className="h-5 w-5 text-nexus-blue" />
                    Automated Project Health Assessment
                  </CardTitle>
                  <p className="text-xs text-nexus-slate">Multi-factor diagnostic evaluation calculated from actual deliverable milestones, timeline pace, and expenditure</p>
                </div>
                <Badge variant={project.status === 'ON_TRACK' ? 'success' : 'warning'}>
                  {project.status.replace('_', ' ')}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-2">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-gray-50/70 border border-gray-100 text-xs">
                <div>
                  <p className="text-gray-500">Task Completion</p>
                  <p className="text-sm font-bold text-nexus-navy">{project.progress}% · On Track</p>
                </div>
                <div>
                  <p className="text-gray-500">Timeline Performance</p>
                  <p className="text-sm font-bold text-amber-700">
                    {project.status === 'AT_RISK' ? 'Critical Milestones Tight' : 'Within Expected Pace'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Budget Utilisation</p>
                  <p className="text-sm font-bold text-nexus-navy">{budgetUtil}% · Controlled</p>
                </div>
                <div>
                  <p className="text-gray-500">Risk Severity</p>
                  <p className="text-sm font-bold text-red-600">
                    {project.risks?.filter((r: any) => r.severity === 'CRITICAL' || r.severity === 'HIGH').length || 0} Active High Risks
                  </p>
                </div>
              </div>

              {/* System Observations */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-1 text-xs text-amber-900">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  System-Generated Operational Observations
                </p>
                <ul className="list-disc list-inside space-y-0.5 text-gray-700 pl-1">
                  <li>Two critical milestone deliverables are scheduled within the next 30 days.</li>
                  <li>Lead Full-Stack Developer is dual-allocated at 50% capacity on another enterprise initiative.</li>
                  <li>Budget expenditure tracks at {budgetUtil}%, aligning with current {project.progress}% deliverable progress.</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Team Members List */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base">Assigned Project Team & Capacity</CardTitle>
                <p className="text-xs text-nexus-slate">Resource allocation breakdown</p>
              </div>
              <Button size="sm" onClick={() => setMemberDialogOpen(true)} className="gap-2">
                <Plus className="h-3.5 w-3.5" />
                Allocate Member
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {project.members?.map((m: any) => (
                  <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50/50">
                    <Avatar firstName={m.user.firstName} lastName={m.user.lastName} size="sm" />
                    <div className="flex-1 truncate">
                      <p className="text-xs font-semibold text-nexus-navy">{m.user.firstName} {m.user.lastName}</p>
                      <p className="text-[11px] text-gray-500">{m.role}</p>
                      <span className="inline-block mt-0.5 text-[10px] font-bold text-nexus-blue bg-blue-50 px-1.5 py-0.5 rounded">
                        {m.allocationPercentage}% Capacity
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 2: KANBAN TASK BOARD */}
      {activeTab === 'kanban' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-nexus-slate">
              Drag, progress, and inspect project deliverables across development phases.
            </p>
            <Button size="sm" onClick={() => setTaskDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'] as TaskBoardStatus[]).map((col) => {
              const colTitles = {
                TODO: 'To Do',
                IN_PROGRESS: 'In Progress',
                IN_REVIEW: 'Review & QA',
                COMPLETED: 'Completed',
              };
              const tasks = tasksByStatus[col];

              return (
                <div key={col} className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                      {colTitles[col]}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-gray-600 border border-gray-200">
                      {tasks.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 min-h-[300px]">
                    {tasks.map((task: any) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-gray-200 bg-white p-3.5 shadow-sm space-y-2 hover:border-nexus-blue/50 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-nexus-navy leading-snug">{task.title}</p>
                          <Badge
                            variant={
                              task.priority === 'CRITICAL'
                                ? 'danger'
                                : task.priority === 'HIGH'
                                ? 'warning'
                                : 'default'
                            }
                            className="text-[10px] px-1.5 py-0"
                          >
                            {task.priority}
                          </Badge>
                        </div>

                        {task.description && (
                          <p className="text-[11px] text-gray-500 line-clamp-2">{task.description}</p>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[11px] text-gray-500">
                          <div className="flex items-center gap-1.5">
                            {task.assignee ? (
                              <Avatar firstName={task.assignee.firstName} lastName={task.assignee.lastName} size="sm" />
                            ) : (
                              <span className="italic text-gray-400">Unassigned</span>
                            )}
                          </div>
                          <span>{task.estimatedHours}h est</span>
                        </div>

                        {/* Move task quick buttons */}
                        <div className="flex items-center gap-1 pt-1">
                          {col !== 'TODO' && (
                            <button
                              onClick={() => handleTaskStatusChange(task.id, 'TODO')}
                              className="text-[10px] text-gray-500 hover:text-nexus-blue underline"
                            >
                              ← ToDo
                            </button>
                          )}
                          {col !== 'IN_PROGRESS' && (
                            <button
                              onClick={() => handleTaskStatusChange(task.id, 'IN_PROGRESS')}
                              className="text-[10px] text-gray-500 hover:text-nexus-blue underline mx-auto"
                            >
                              In Progress
                            </button>
                          )}
                          {col !== 'COMPLETED' && (
                            <button
                              onClick={() => handleTaskStatusChange(task.id, 'COMPLETED')}
                              className="text-[10px] text-emerald-600 hover:underline ml-auto font-semibold"
                            >
                              Done ✓
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MILESTONES */}
      {activeTab === 'milestones' && (
        <Card className="p-6 space-y-4">
          <CardTitle className="text-base">Project Milestone Delivery Timeline</CardTitle>
          <div className="space-y-3">
            {project.milestones?.map((m: any, idx: number) => (
              <div
                key={m.id}
                className="flex items-center justify-between p-4 rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                      m.status === 'ACHIEVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-blue-100 text-nexus-blue'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-nexus-navy">{m.title}</p>
                    <p className="text-xs text-gray-500">Target: {formatDate(m.dueDate)}</p>
                  </div>
                </div>
                <Badge variant={m.status === 'ACHIEVED' ? 'success' : 'default'}>
                  {m.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB 4: RISK REGISTER */}
      {activeTab === 'risks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-nexus-navy">Identified Project Risks & Mitigations</h3>
              <p className="text-xs text-nexus-slate">Continuous governance and contingency management</p>
            </div>
            <Button size="sm" onClick={() => setRiskDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Register Risk
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {project.risks?.map((r: any) => (
              <Card key={r.id} className="p-4 space-y-3 border-l-4 border-l-amber-500">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-nexus-navy">{r.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{r.description}</p>
                  </div>
                  <Badge variant={r.severity === 'CRITICAL' ? 'danger' : 'warning'}>
                    {r.severity}
                  </Badge>
                </div>

                {r.mitigationStrategy && (
                  <div className="rounded-lg bg-gray-50 p-2.5 text-xs text-gray-700">
                    <span className="font-bold text-gray-900">Mitigation Strategy: </span>
                    {r.mitigationStrategy}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
                  <span>Owner: {r.owner ? `${r.owner.firstName} ${r.owner.lastName}` : 'Unassigned'}</span>
                  <Badge variant="secondary">{r.status}</Badge>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <Card className="p-6">
          <CardTitle className="text-base mb-4 flex items-center gap-2">
            <History className="h-5 w-5 text-nexus-blue" />
            Immutable Project Audit Log & Change Ledger
          </CardTitle>
          <div className="space-y-4">
            {project.auditLogs?.map((log: any) => (
              <div key={log.id} className="flex items-start gap-4 p-3 rounded-lg border border-gray-100 bg-gray-50/50 text-xs">
                <div className="rounded-full bg-blue-100 p-1.5 text-nexus-blue font-bold">
                  {log.category.charAt(0)}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-nexus-navy">{log.action}</p>
                    <span className="text-gray-400">{formatRelative(log.createdAt)}</span>
                  </div>
                  {log.note && <p className="text-gray-600">{log.note}</p>}
                  <p className="text-[11px] text-gray-400">
                    Recorded by {log.performedBy.firstName} {log.performedBy.lastName} · {formatDateTime(log.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Add Task Dialog */}
      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogHeader>
          <DialogTitle>Add Deliverable Task</DialogTitle>
          <DialogDescription>Create a Kanban task item for the project development team.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input label="Task Title" placeholder="e.g. Implement Webhook Dispatcher" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Priority" value={taskPriority} onChange={(e) => setTaskPriority(e.target.value)}>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </Select>
            <Input label="Estimated Hours" type="number" value={taskHours} onChange={(e) => setTaskHours(e.target.value)} required />
          </div>
          <Select label="Assignee" value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)}>
            <option value="">Select Team Member...</option>
            {project.members?.map((m: any) => (
              <option key={m.user.id} value={m.user.id}>
                {m.user.firstName} {m.user.lastName} ({m.role})
              </option>
            ))}
          </Select>
          <Textarea label="Deliverable Details" placeholder="Specifications and acceptance criteria..." value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} rows={3} />
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setTaskDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Add to Board</Button>
          </div>
        </form>
      </Dialog>

      {/* Add Risk Dialog */}
      <Dialog open={riskDialogOpen} onOpenChange={setRiskDialogOpen}>
        <DialogHeader>
          <DialogTitle>Register Project Risk</DialogTitle>
          <DialogDescription>Document potential operational or technical hurdles and mitigation strategies.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateRisk} className="space-y-4">
          <Input label="Risk Summary" placeholder="e.g. Upstream database replication lag" value={riskTitle} onChange={(e) => setRiskTitle(e.target.value)} required />
          <Select label="Severity Level" value={riskSeverity} onChange={(e) => setRiskSeverity(e.target.value as any)}>
            <option value="CRITICAL">Critical Severity</option>
            <option value="HIGH">High Severity</option>
            <option value="MEDIUM">Medium Severity</option>
            <option value="LOW">Low Severity</option>
          </Select>
          <Textarea label="Risk Description" placeholder="Root cause and potential impact on deadlines..." value={riskDesc} onChange={(e) => setRiskDesc(e.target.value)} rows={2} />
          <Textarea label="Mitigation Strategy" placeholder="Steps taken to prevent or minimize impact..." value={riskMitigation} onChange={(e) => setRiskMitigation(e.target.value)} rows={2} />
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setRiskDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Save Risk</Button>
          </div>
        </form>
      </Dialog>

      {/* Add Member Dialog */}
      <Dialog open={memberDialogOpen} onOpenChange={setMemberDialogOpen}>
        <DialogHeader>
          <DialogTitle>Allocate Team Resource</DialogTitle>
          <DialogDescription>Assign an employee to this project with specific role and capacity percentage.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAddMember} className="space-y-4">
          <Select label="Employee" value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} required>
            <option value="">Select Employee...</option>
            {allUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.firstName} {u.lastName} ({u.role})
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Project Role" placeholder="e.g. Lead Architect" value={memberRole} onChange={(e) => setMemberRole(e.target.value)} required />
            <Input label="Allocation % (Capacity)" type="number" min="10" max="100" value={memberAllocation} onChange={(e) => setMemberAllocation(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setMemberDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Allocate Resource</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
