import React, { useState } from 'react';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { ticketsApi } from '@/lib/api';
import { useToast } from '@/components/ui/toast';
import type { TicketPriority } from '@nexus/shared';

interface CreateTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateTicketDialog({ open, onOpenChange, onSuccess }: CreateTicketDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('MEDIUM');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ticketsApi.create({
        title,
        description,
        priority,
      });
      toast({ title: 'Ticket Created', description: 'Your request has been routed to IT operations', type: 'success' });
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      onOpenChange(false);
      onSuccess();
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Failed to submit ticket', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Raise New IT Ticket</DialogTitle>
        <DialogDescription>
          Submit an incident report, hardware request, or software technical assistance ticket.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Subject / Issue Summary"
          placeholder="e.g. Cannot connect to Office VPN from remote network"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Priority Level"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TicketPriority)}
          >
            <option value="LOW">Low (P4) - Inquiry / Minor</option>
            <option value="MEDIUM">Medium (P3) - Normal business impact</option>
            <option value="HIGH">High (P2) - Department blockage</option>
            <option value="CRITICAL">Critical (P1) - Enterprise outage</option>
          </Select>

          <Select label="Category">
            <option value="network">Network & Connectivity</option>
            <option value="hardware">Hardware & Peripherals</option>
            <option value="software">Software & Access</option>
            <option value="email">Email & Calendar</option>
          </Select>
        </div>

        <Textarea
          label="Detailed Description & Steps to Reproduce"
          placeholder="Provide error codes, troubleshooting attempted, or asset serial tag..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          required
        />

        <div className="flex justify-end gap-3 pt-3 border-t">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Create Ticket'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
