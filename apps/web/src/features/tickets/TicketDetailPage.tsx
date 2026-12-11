import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ShieldCheck, UserCheck, Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { ticketsApi, usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';
import { formatDateTime, formatRelative } from '@/lib/utils';
import type { TicketResponse, UserProfile } from '@nexus/shared';

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toast } = useToast();

  const [ticket, setTicket] = useState<TicketResponse | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [supportStaff, setSupportStaff] = useState<UserProfile[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const fetchTicketDetails = async () => {
    if (!id) return;
    try {
      const [ticketRes, commentsRes, historyRes] = await Promise.all([
        ticketsApi.getById(id),
        ticketsApi.getComments(id),
        ticketsApi.getHistory(id),
      ]);
      setTicket(ticketRes.data);
      setComments(commentsRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      console.error(err);
      toast({ title: 'Error', description: 'Could not load ticket details', type: 'error' });
    }
  };

  useEffect(() => {
    fetchTicketDetails();
    if (user?.role === 'IT_ADMIN' || user?.role === 'IT_SUPPORT') {
      usersApi.list({ role: 'IT_SUPPORT' }).then((res) => {
        setSupportStaff(res.data.data);
      }).catch(() => {});
    }
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    if (!id) return;
    try {
      await ticketsApi.update(id, { status: newStatus as any });
      toast({ title: 'Status Updated', description: `Ticket marked as ${newStatus}`, type: 'success' });
      fetchTicketDetails();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to update status', type: 'error' });
    }
  };

  const handleAssignChange = async (assigneeId: string) => {
    if (!id) return;
    try {
      await ticketsApi.assign(id, assigneeId);
      toast({ title: 'Assigned', description: 'Ticket technician updated', type: 'success' });
      fetchTicketDetails();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to assign ticket', type: 'error' });
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newComment.trim()) return;
    setSubmittingComment(true);
    try {
      await ticketsApi.addComment(id, { content: newComment, isInternal });
      setNewComment('');
      setIsInternal(false);
      fetchTicketDetails();
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to post comment', type: 'error' });
    } finally {
      setSubmittingComment(false);
    }
  };

  if (!ticket) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-nexus-blue border-t-transparent" />
      </div>
    );
  }

  const isTechnician = user?.role === 'IT_ADMIN' || user?.role === 'IT_SUPPORT';

  return (
    <div className="space-y-6">
      {/* Back button & Title Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/tickets')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Tickets
        </Button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-nexus-blue bg-blue-50 px-2 py-0.5 rounded">
              {ticket.ticketNumber}
            </span>
            <Badge variant={ticket.status === 'RESOLVED' ? 'success' : 'default'}>
              {ticket.status.replace('_', ' ')}
            </Badge>
            <Badge variant={ticket.priority === 'CRITICAL' ? 'danger' : 'warning'}>
              {ticket.priority} PRIORITY
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">{ticket.title}</h1>
        </div>

        {isTechnician && (
          <div className="flex items-center gap-3">
            {ticket.status !== 'RESOLVED' && (
              <Button
                onClick={() => handleStatusChange('RESOLVED')}
                className="gap-2 bg-nexus-success hover:bg-emerald-700 text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                Resolve Ticket
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Main Grid: Left Details & Comments, Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Description Card */}
          <Card>
            <CardHeader className="border-b border-gray-100 bg-gray-50/50 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar firstName={ticket.requester.firstName} lastName={ticket.requester.lastName} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-nexus-navy">
                      {ticket.requester.firstName} {ticket.requester.lastName}
                    </p>
                    <p className="text-xs text-gray-500">Logged {formatDateTime(ticket.createdAt)}</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4 text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">
              {ticket.description}
            </CardContent>
          </Card>

          {/* Conversation & Updates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ticket Activity & Communication</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Comments Feed */}
              <div className="space-y-4">
                {comments.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No notes or technician updates yet.</p>
                ) : (
                  comments.map((c) => (
                    <div
                      key={c.id}
                      className={`flex gap-3 p-4 rounded-xl ${
                        c.isInternal
                          ? 'bg-amber-50/60 border border-amber-200'
                          : 'bg-gray-50/80 border border-gray-100'
                      }`}
                    >
                      <Avatar firstName={c.author.firstName} lastName={c.author.lastName} size="sm" />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-nexus-navy">
                            {c.author.firstName} {c.author.lastName}
                          </span>
                          <span className="text-[11px] text-gray-400">{formatRelative(c.createdAt)}</span>
                        </div>
                        {c.isInternal && (
                          <span className="inline-block text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                            Internal IT Note
                          </span>
                        )}
                        <p className="text-sm text-gray-800 whitespace-pre-wrap pt-1">{c.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Box */}
              <form onSubmit={handleAddComment} className="pt-4 border-t space-y-3">
                <Textarea
                  placeholder="Type a response or internal diagnostic finding..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  required
                />
                <div className="flex items-center justify-between">
                  {isTechnician && (
                    <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInternal}
                        onChange={(e) => setIsInternal(e.target.checked)}
                        className="rounded text-nexus-blue"
                      />
                      <span>Mark as internal private note (hidden from employee)</span>
                    </label>
                  )}
                  <Button type="submit" size="sm" disabled={submittingComment} className="gap-2 ml-auto">
                    <Send className="h-3.5 w-3.5" />
                    {submittingComment ? 'Sending...' : 'Post Message'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar Metadata */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-sm uppercase tracking-wider text-gray-500 font-bold">
                Ticket Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-sm">
              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase">Lifecycle Status</label>
                {isTechnician ? (
                  <Select
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="mt-1"
                  >
                    <option value="OPEN">Open</option>
                    <option value="ASSIGNED">Assigned</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="WAITING">Waiting on Requester</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </Select>
                ) : (
                  <p className="mt-1 font-semibold">{ticket.status.replace('_', ' ')}</p>
                )}
              </div>

              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase">Assigned Technician</label>
                {isTechnician ? (
                  <Select
                    value={ticket.assignee?.id || ''}
                    onChange={(e) => handleAssignChange(e.target.value)}
                    className="mt-1"
                  >
                    <option value="">Unassigned</option>
                    {supportStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.firstName} {s.lastName}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <p className="mt-1 font-semibold">
                    {ticket.assignee ? `${ticket.assignee.firstName} ${ticket.assignee.lastName}` : 'Unassigned'}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase">SLA Target Resolution</label>
                <div className="mt-1 flex items-center gap-2 text-xs font-mono text-nexus-blue bg-blue-50 p-2 rounded-lg">
                  <Clock className="h-4 w-4" />
                  <span>{ticket.dueResolutionAt ? formatDateTime(ticket.dueResolutionAt) : 'Standard 4h SLA'}</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase">Category</label>
                <p className="mt-1 font-medium">{ticket.category?.name || 'General Inquiry'}</p>
              </div>

              <div>
                <label className="text-xs text-gray-500 font-semibold uppercase">Department</label>
                <p className="mt-1 font-medium">{ticket.department?.name || 'Engineering'}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
