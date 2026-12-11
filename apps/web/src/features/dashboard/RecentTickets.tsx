import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { formatRelative } from '@/lib/utils';
import type { TicketResponse } from '@nexus/shared';

export function RecentTickets({ tickets }: { tickets: TicketResponse[] }) {
  const navigate = useNavigate();

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return <Badge variant="danger">CRITICAL</Badge>;
      case 'HIGH':
        return <Badge variant="warning">HIGH</Badge>;
      case 'MEDIUM':
        return <Badge variant="default">MEDIUM</Badge>;
      default:
        return <Badge variant="success">LOW</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="default">OPEN</Badge>;
      case 'IN_PROGRESS':
      case 'ASSIGNED':
        return <Badge variant="warning">{status.replace('_', ' ')}</Badge>;
      case 'RESOLVED':
        return <Badge variant="success">RESOLVED</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (!tickets.length) {
    return <p className="p-6 text-sm text-nexus-slate text-center">No recent tickets logged</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Ticket #</TableHead>
          <TableHead>Summary</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Requester</TableHead>
          <TableHead>Logged</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tickets.map((t) => (
          <TableRow
            key={t.id}
            onClick={() => navigate(`/tickets/${t.id}`)}
            className="cursor-pointer hover:bg-blue-50/40"
          >
            <TableCell className="font-mono text-xs font-semibold text-nexus-blue">
              {t.ticketNumber}
            </TableCell>
            <TableCell className="font-medium text-gray-900 max-w-xs truncate">
              {t.title}
            </TableCell>
            <TableCell>{getPriorityBadge(t.priority)}</TableCell>
            <TableCell>{getStatusBadge(t.status)}</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Avatar firstName={t.requester.firstName} lastName={t.requester.lastName} size="sm" />
                <span className="text-xs text-gray-700">
                  {t.requester.firstName} {t.requester.lastName}
                </span>
              </div>
            </TableCell>
            <TableCell className="text-xs text-gray-500">
              {formatRelative(t.createdAt)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
