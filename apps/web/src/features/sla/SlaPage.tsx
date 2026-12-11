import React, { useState, useEffect } from 'react';
import { Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { slaApi } from '@/lib/api';

export default function SlaPage() {
  const [policies, setPolicies] = useState<any[]>([]);
  const [breaches, setBreaches] = useState<any[]>([]);

  useEffect(() => {
    slaApi.listPolicies().then((res) => setPolicies(res.data)).catch(() => {});
    slaApi.getBreaches().then((res) => setBreaches(res.data.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">SLA & Escalation Policies</h1>
        <p className="text-sm text-nexus-slate">
          Configured service level agreement targets, response windows, and automatic breach escalations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-5 w-5 text-nexus-blue" />
              Active SLA Target Tiers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Priority</TableHead>
                  <TableHead>First Response</TableHead>
                  <TableHead>Resolution Target</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {policies.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-bold text-xs">
                      {p.priority === 'CRITICAL' && <Badge variant="danger">CRITICAL</Badge>}
                      {p.priority === 'HIGH' && <Badge variant="warning">HIGH</Badge>}
                      {p.priority === 'MEDIUM' && <Badge variant="default">MEDIUM</Badge>}
                      {p.priority === 'LOW' && <Badge variant="success">LOW</Badge>}
                    </TableCell>
                    <TableCell className="text-sm font-semibold">{p.responseTimeMinutes} mins</TableCell>
                    <TableCell className="text-sm font-semibold">
                      {Math.round(p.resolutionTimeMinutes / 60)} hrs ({p.resolutionTimeMinutes}m)
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">Active</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-nexus-danger" />
              Recent SLA Breaches & Escalations
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket #</TableHead>
                  <TableHead>Breach Type</TableHead>
                  <TableHead>Breached At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {breaches.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-emerald-600 font-medium">
                      <CheckCircle2 className="h-5 w-5 mx-auto mb-1 text-emerald-600" />
                      100% SLA Compliance. No active breaches logged.
                    </TableCell>
                  </TableRow>
                ) : (
                  breaches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs font-bold text-nexus-blue">
                        {b.ticket.ticketNumber}
                      </TableCell>
                      <TableCell className="text-xs text-nexus-danger font-semibold">{b.breachType}</TableCell>
                      <TableCell className="text-xs text-gray-500">{new Date(b.breachedAt).toLocaleTimeString()}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
