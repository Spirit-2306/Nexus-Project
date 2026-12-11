import React, { useState, useEffect } from 'react';
import { UserPlus, UserMinus, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { onboardingApi, usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';
import type { UserProfile } from '@nexus/shared';

export default function OnboardingPage() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [processes, setProcesses] = useState<any[]>([]);
  const [employees, setEmployees] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProcesses = () => {
    setLoading(true);
    onboardingApi
      .list()
      .then((res) => setProcesses(res.data.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProcesses();
    usersApi.list().then((res) => setEmployees(res.data.data)).catch(() => {});
  }, []);

  const handleToggleTask = async (processId: string, taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      await onboardingApi.updateTask(processId, taskId, nextStatus);
      toast({ title: 'Task Updated', description: `Marked as ${nextStatus}`, type: 'success' });
      fetchProcesses();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update task', type: 'error' });
    }
  };

  const handleStartProcess = async (type: 'ONBOARDING' | 'OFFBOARDING') => {
    if (employees.length === 0) return;
    try {
      await onboardingApi.create({
        userId: employees[0].id,
        type,
      });
      toast({ title: `${type} Initiated`, description: 'Checklist workflow activated', type: 'success' });
      fetchProcesses();
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Failed to start process', type: 'error' });
    }
  };

  const isTechnician = user?.role === 'IT_ADMIN' || user?.role === 'IT_SUPPORT';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">
            Employee IT Onboarding & Offboarding
          </h1>
          <p className="text-sm text-nexus-slate">
            System access provision, hardware logistics, and security checklist workflows
          </p>
        </div>
        {isTechnician && (
          <div className="flex items-center gap-3">
            <Button onClick={() => handleStartProcess('ONBOARDING')} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Start Onboarding
            </Button>
            <Button onClick={() => handleStartProcess('OFFBOARDING')} variant="outline" className="gap-2">
              <UserMinus className="h-4 w-4" />
              Start Offboarding
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {processes.map((proc) => (
          <Card key={proc.id} className="overflow-hidden">
            <CardHeader className="bg-gray-50/70 border-b border-gray-100 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={proc.type === 'ONBOARDING' ? 'default' : 'danger'}>
                    {proc.type}
                  </Badge>
                  <Badge variant={proc.status === 'COMPLETED' ? 'success' : 'warning'}>
                    {proc.status}
                  </Badge>
                </div>
                <span className="text-xs font-bold text-nexus-blue">{proc.progress}% Done</span>
              </div>
              <CardTitle className="mt-2 text-base">
                {proc.user.firstName} {proc.user.lastName} ({proc.user.email})
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-4 space-y-3">
              {/* Progress Bar */}
              <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-nexus-blue transition-all duration-300"
                  style={{ width: `${proc.progress}%` }}
                />
              </div>

              {/* Tasks List */}
              <div className="space-y-2 pt-2">
                {proc.tasks.map((task: any) => (
                  <div
                    key={task.id}
                    onClick={() => isTechnician && handleToggleTask(proc.id, task.id, task.status)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border text-xs transition-colors ${
                      isTechnician ? 'cursor-pointer hover:bg-gray-50' : ''
                    } ${
                      task.status === 'COMPLETED'
                        ? 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                        : 'border-gray-200 bg-white text-gray-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {task.status === 'COMPLETED' ? (
                        <CheckCircle2 className="h-4 w-4 text-nexus-success flex-shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-gray-400 flex-shrink-0" />
                      )}
                      <span className={task.status === 'COMPLETED' ? 'line-through text-gray-500' : 'font-medium'}>
                        {task.title}
                      </span>
                    </div>
                    {task.status === 'COMPLETED' && (
                      <span className="text-[10px] text-emerald-700 font-semibold uppercase">Verified</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
