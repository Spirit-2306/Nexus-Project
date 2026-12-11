import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Building2,
  Users,
  ShieldCheck,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { usersApi, departmentsApi } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import type { UserProfile, UserRole } from '@nexus/shared';

export default function UsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Pagination & Filters
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    title: '',
    email: '',
    password: '',
    departmentId: '',
    role: 'EMPLOYEE' as UserRole,
  });

  const fetchDepartments = async () => {
    try {
      const res = await departmentsApi.list();
      setDepartments(res.data);
    } catch (err) {
      console.error('Failed to load departments', err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {
        page,
        pageSize,
      };
      if (search.trim()) params.search = search.trim();
      if (selectedDept) params.departmentId = selectedDept;
      if (selectedRole) params.role = selectedRole;

      const res = await usersApi.list(params);
      setUsers(res.data.data);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
      toast({ title: 'Fetch Error', description: 'Could not load enterprise employee directory', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [page, pageSize, selectedDept, selectedRole]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await usersApi.create(formData);
      toast({
        title: 'Employee Onboarded',
        description: `${formData.firstName} ${formData.lastName} (${formData.title || 'Team Member'}) added to organization`,
        type: 'success',
      });
      setDialogOpen(false);
      setFormData({
        firstName: '',
        lastName: '',
        title: '',
        email: '',
        password: '',
        departmentId: '',
        role: 'EMPLOYEE',
      });
      fetchUsers();
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Failed to create user',
        type: 'error',
      });
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'IT_ADMIN':
        return 'danger';
      case 'MANAGEMENT':
        return 'indigo';
      case 'IT_SUPPORT':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getHierarchyBadge = (title: string | null) => {
    if (!title) return null;
    const t = title.toLowerCase();
    if (t.includes('chief') || t.includes('officer') || t.includes('ceo') || t.includes('cto') || t.includes('cfo')) {
      return <Badge variant="indigo" className="text-[10px] py-0 px-1.5 font-bold">C-Suite / L1</Badge>;
    }
    if (t.includes('vp') || t.includes('vice president')) {
      return <Badge variant="indigo" className="text-[10px] py-0 px-1.5 font-semibold">VP / L2</Badge>;
    }
    if (t.includes('director') || t.includes('head')) {
      return <Badge variant="default" className="text-[10px] py-0 px-1.5 font-medium">Director / L3</Badge>;
    }
    if (t.includes('manager') || t.includes('lead')) {
      return <Badge variant="warning" className="text-[10px] py-0 px-1.5">Lead / L4</Badge>;
    }
    if (t.includes('senior') || t.includes('principal') || t.includes('staff')) {
      return <Badge variant="success" className="text-[10px] py-0 px-1.5">Senior / L5</Badge>;
    }
    return <span className="text-[11px] text-nexus-slate">Associate / L6</span>;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">Enterprise Workforce Directory</h1>
            <Badge variant="indigo" className="flex items-center gap-1 font-semibold">
              <Sparkles className="h-3 w-3" />
              {total > 0 ? `${total} Members Seeded` : '500+ Members'}
            </Badge>
          </div>
          <p className="text-sm text-nexus-slate mt-0.5">
            Complete organizational hierarchy across 7 departments, leadership tiers, IT operations, and staff.
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2 shadow-sm">
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4 border border-slate-100 shadow-sm bg-gradient-to-br from-white to-indigo-50/30">
          <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-nexus-slate uppercase tracking-wider">Total Headcount</p>
            <h3 className="text-2xl font-bold text-nexus-navy">{total || 480}</h3>
            <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="h-3 w-3" /> 100% Active Directory
            </p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border border-slate-100 shadow-sm bg-gradient-to-br from-white to-purple-50/30">
          <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-nexus-slate uppercase tracking-wider">Business Units</p>
            <h3 className="text-2xl font-bold text-nexus-navy">{departments.length || 7}</h3>
            <p className="text-xs text-nexus-slate mt-0.5">Engineering, Product, IT, Sales & HR</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border border-slate-100 shadow-sm bg-gradient-to-br from-white to-blue-50/30">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-nexus-slate uppercase tracking-wider">IT Operations Crew</p>
            <h3 className="text-2xl font-bold text-nexus-navy">24</h3>
            <p className="text-xs text-nexus-slate mt-0.5">Admins, SecOps & Support Techs</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4 border border-slate-100 shadow-sm bg-gradient-to-br from-white to-emerald-50/30">
          <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-nexus-slate uppercase tracking-wider">Executive & Mgmt</p>
            <h3 className="text-2xl font-bold text-nexus-navy">35</h3>
            <p className="text-xs text-nexus-slate mt-0.5">C-Level, VPs & Department Heads</p>
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 border border-slate-200 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-nexus-slate" />
              <input
                type="text"
                placeholder="Search by employee name, corporate email, or role title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <Button type="submit" variant="default" className="text-xs px-4">
              Search
            </Button>
            {search && (
              <Button
                type="button"
                variant="outline"
                className="text-xs"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                  fetchUsers();
                }}
              >
                Clear
              </Button>
            )}
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-nexus-slate font-medium">
              <Filter className="h-3.5 w-3.5" />
              Filters:
            </div>
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setPage(1);
              }}
              className="text-xs rounded-lg border border-slate-200 py-2 px-2.5 bg-white text-nexus-navy focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">All Departments ({departments.length})</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>

            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setPage(1);
              }}
              className="text-xs rounded-lg border border-slate-200 py-2 px-2.5 bg-white text-nexus-navy focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">All Roles</option>
              <option value="IT_ADMIN">IT Administrator</option>
              <option value="IT_SUPPORT">IT Support Technician</option>
              <option value="MANAGEMENT">Management & Executive</option>
              <option value="EMPLOYEE">Standard Employee</option>
            </select>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="text-xs rounded-lg border border-slate-200 py-2 px-2.5 bg-white text-nexus-navy focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value={15}>15 per page</option>
              <option value={25}>25 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Directory Table */}
      <Card className="border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80">
              <TableHead className="w-[320px]">Employee & Hierarchy</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Corporate Email</TableHead>
              <TableHead>System Role</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-nexus-slate">
                  Loading enterprise directory...
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-nexus-slate">
                  No employee records matched your criteria.
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id} className="hover:bg-slate-50/60 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar firstName={u.firstName} lastName={u.lastName} size="md" />
                      <div>
                        <div className="font-semibold text-nexus-navy text-sm">
                          {u.firstName} {u.lastName}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-nexus-slate font-medium">
                            {u.title || 'Enterprise Associate'}
                          </span>
                          {getHierarchyBadge(u.title)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Building2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                      <span>{u.department?.name || 'General Enterprise'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-nexus-slate font-mono">
                    {u.email}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getRoleBadgeVariant(u.role)}>
                      {u.role.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-nexus-slate">
          <div>
            Showing <span className="font-semibold text-nexus-navy">{(page - 1) * pageSize + 1}</span> to{' '}
            <span className="font-semibold text-nexus-navy">
              {Math.min(page * pageSize, total)}
            </span>{' '}
            of <span className="font-semibold text-nexus-navy">{total}</span> employees
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="gap-1 text-xs h-8"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            <span className="px-2 font-medium">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="gap-1 text-xs h-8"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Add Employee Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>Add New Employee</DialogTitle>
          <DialogDescription>
            Create login credentials, assign hierarchy title, department, and security role.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Designation / Title"
              placeholder="e.g. Senior Frontend Architect"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <Select
              label="Department"
              value={formData.departmentId}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Corporate Email"
            type="email"
            placeholder="e.g. employee@acme.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <Input
            label="Default Password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          <Select
            label="Security Role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
          >
            <option value="EMPLOYEE">Employee (Self-Service)</option>
            <option value="IT_SUPPORT">IT Support Technician</option>
            <option value="MANAGEMENT">Management (Analytics)</option>
            <option value="IT_ADMIN">IT Administrator (Full Control)</option>
          </Select>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Account</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
