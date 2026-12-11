import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { CreateTicketDialog } from './CreateTicketDialog';
import { ticketsApi } from '@/lib/api';
import { formatRelative } from '@/lib/utils';
import type { TicketResponse } from '@nexus/shared';

export default function TicketsPage() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<TicketResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchTickets = () => {
    setLoading(true);
    ticketsApi
      .list({
        status: status || undefined,
        priority: priority || undefined,
        search: search || undefined,
        pageSize: 20,
      })
      .then((res) => {
        setTickets(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTickets();
  }, [status, priority]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTickets();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">Helpdesk & Incident Tickets</h1>
          <p className="text-sm text-nexus-slate">
            Manage company-wide IT support requests, investigations, and resolutions ({total} total tickets)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchTickets} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Raise Ticket
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Filter by ticket number, summary, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-nexus-blue"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
              <option value="">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </Select>

            <Select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-36">
              <option value="">All Priorities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </Select>

            <Button type="submit" variant="secondary" size="sm">
              Apply
            </Button>
          </div>
        </form>
      </Card>

      {/* Tickets Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Requester</TableHead>
              <TableHead>Assignee</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-nexus-slate">
                  No tickets match the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((t) => (
                <TableRow
                  key={t.id}
                  onClick={() => navigate(`/tickets/${t.id}`)}
                  className="cursor-pointer hover:bg-blue-50/40"
                >
                  <TableCell className="font-mono text-xs font-bold text-nexus-blue">
                    {t.ticketNumber}
                  </TableCell>
                  <TableCell className="font-medium text-gray-900 max-w-sm truncate">
                    {t.title}
                  </TableCell>
                  <TableCell>
                    {t.priority === 'CRITICAL' && <Badge variant="danger">CRITICAL</Badge>}
                    {t.priority === 'HIGH' && <Badge variant="warning">HIGH</Badge>}
                    {t.priority === 'MEDIUM' && <Badge variant="default">MEDIUM</Badge>}
                    {t.priority === 'LOW' && <Badge variant="success">LOW</Badge>}
                  </TableCell>
                  <TableCell>
                    {t.status === 'OPEN' && <Badge variant="default">OPEN</Badge>}
                    {t.status === 'ASSIGNED' && <Badge variant="warning">ASSIGNED</Badge>}
                    {t.status === 'IN_PROGRESS' && <Badge variant="warning">IN PROGRESS</Badge>}
                    {t.status === 'RESOLVED' && <Badge variant="success">RESOLVED</Badge>}
                    {t.status === 'CLOSED' && <Badge variant="secondary">CLOSED</Badge>}
                  </TableCell>
                  <TableCell className="text-xs text-gray-600">
                    {t.category?.name || 'General'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar firstName={t.requester.firstName} lastName={t.requester.lastName} size="sm" />
                      <span className="text-xs text-gray-700">
                        {t.requester.firstName} {t.requester.lastName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {t.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar firstName={t.assignee.firstName} lastName={t.assignee.lastName} size="sm" />
                        <span className="text-xs text-gray-700">
                          {t.assignee.firstName} {t.assignee.lastName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-gray-500 whitespace-nowrap">
                    {formatRelative(t.createdAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <CreateTicketDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={fetchTickets}
      />
    </div>
  );
}
