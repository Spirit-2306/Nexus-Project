import React, { useState, useEffect } from 'react';
import { Plus, Monitor, CheckCircle, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { assetsApi, usersApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';
import { formatDate } from '@/lib/utils';
import type { AssetResponse, UserProfile, AssetCategory } from '@nexus/shared';

export default function AssetsPage() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [assets, setAssets] = useState<AssetResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<AssetResponse | null>(null);
  const [employees, setEmployees] = useState<UserProfile[]>([]);
  const [assigneeId, setAssigneeId] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('LAPTOP');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');

  const fetchAssets = () => {
    setLoading(true);
    assetsApi
      .list({ pageSize: 50 })
      .then((res) => setAssets(res.data.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAssets();
    usersApi.list({ pageSize: 50 }).then((res) => setEmployees(res.data.data)).catch(() => {});
  }, []);

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await assetsApi.create({
        name,
        category,
        brand,
        model,
        serialNumber,
      });
      toast({ title: 'Asset Created', description: 'Hardware item entered into inventory', type: 'success' });
      setCreateDialogOpen(false);
      setName('');
      setBrand('');
      setModel('');
      setSerialNumber('');
      fetchAssets();
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Failed to create asset', type: 'error' });
    }
  };

  const handleAssignAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset || !assigneeId) return;
    try {
      await assetsApi.assign(selectedAsset.id, { userId: assigneeId });
      toast({ title: 'Asset Assigned', description: `Device allocated to employee`, type: 'success' });
      setAssignDialogOpen(false);
      fetchAssets();
    } catch (err: any) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Assignment failed', type: 'error' });
    }
  };

  const handleReturnAsset = async (asset: AssetResponse) => {
    try {
      await assetsApi.returnAsset(asset.id, { returnCondition: 'GOOD' });
      toast({ title: 'Asset Returned', description: `${asset.assetTag} checked back into available pool`, type: 'success' });
      fetchAssets();
    } catch (err: any) {
      toast({ title: 'Error', description: 'Return failed', type: 'error' });
    }
  };

  const isAdmin = user?.role === 'IT_ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">IT Asset Management</h1>
          <p className="text-sm text-nexus-slate">
            Digital hardware inventory, warranty tracking, and allocation lifecycle
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchAssets} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {isAdmin && (
            <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add IT Device
            </Button>
          )}
        </div>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Asset Tag</TableHead>
              <TableHead>Device Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Brand & Model</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Allocated Employee</TableHead>
              <TableHead>Warranty Expiry</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {assets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-nexus-slate">
                  No assets currently recorded in inventory.
                </TableCell>
              </TableRow>
            ) : (
              assets.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-xs font-bold text-nexus-blue">
                    {a.assetTag}
                  </TableCell>
                  <TableCell className="font-semibold text-gray-900">{a.name}</TableCell>
                  <TableCell className="text-xs uppercase font-medium text-gray-600">{a.category}</TableCell>
                  <TableCell className="text-xs text-gray-600">
                    {a.brand} {a.model}
                  </TableCell>
                  <TableCell>
                    {a.status === 'AVAILABLE' && <Badge variant="success">AVAILABLE</Badge>}
                    {a.status === 'ASSIGNED' && <Badge variant="default">ASSIGNED</Badge>}
                    {a.status === 'MAINTENANCE' && <Badge variant="warning">MAINTENANCE</Badge>}
                    {a.status === 'RETIRED' && <Badge variant="secondary">RETIRED</Badge>}
                  </TableCell>
                  <TableCell>
                    {a.currentAssignment ? (
                      <span className="text-xs font-medium text-nexus-navy">
                        {a.currentAssignment.user.firstName} {a.currentAssignment.user.lastName}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Unallocated</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-gray-500">
                    {a.warrantyExpiry ? formatDate(a.warrantyExpiry) : 'N/A'}
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      {a.status === 'AVAILABLE' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedAsset(a);
                            setAssignDialogOpen(true);
                          }}
                        >
                          Allocate
                        </Button>
                      ) : a.status === 'ASSIGNED' ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleReturnAsset(a)}
                          className="text-amber-700 hover:bg-amber-50"
                        >
                          Deallocate
                        </Button>
                      ) : null}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Create Asset Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogHeader>
          <DialogTitle>Register New IT Asset</DialogTitle>
          <DialogDescription>Add a workstation, monitor, or peripheral device to company assets.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleCreateAsset} className="space-y-4">
          <Input label="Device Title" placeholder="e.g. Dell XPS 15 9530" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value as any)}>
              <option value="LAPTOP">Laptop</option>
              <option value="DESKTOP">Desktop Workstation</option>
              <option value="MONITOR">Monitor / Display</option>
              <option value="KEYBOARD">Keyboard</option>
              <option value="MOUSE">Mouse / Pointer</option>
              <option value="NETWORK">Network Gear</option>
            </Select>
            <Input label="Brand" placeholder="e.g. Apple / Dell" value={brand} onChange={(e) => setBrand(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Model Code" placeholder="e.g. A2991" value={model} onChange={(e) => setModel(e.target.value)} />
            <Input label="Serial Number" placeholder="e.g. C02G..." value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Save to Inventory</Button>
          </div>
        </form>
      </Dialog>

      {/* Assign Asset Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogHeader>
          <DialogTitle>Allocate {selectedAsset?.name}</DialogTitle>
          <DialogDescription>Select the employee receiving this company hardware device.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleAssignAsset} className="space-y-4">
          <Select label="Select Employee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} required>
            <option value="">Select Employee...</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.firstName} {e.lastName} ({e.email})
              </option>
            ))}
          </Select>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button type="button" variant="outline" onClick={() => setAssignDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Confirm Allocation</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
