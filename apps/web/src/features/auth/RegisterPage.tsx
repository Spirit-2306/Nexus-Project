import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    organizationName: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData);
      toast({ title: 'Organization created!', description: 'Tenant initialized with admin credentials', type: 'success' });
      navigate('/dashboard');
    } catch (err: any) {
      toast({
        title: 'Registration Failed',
        description: err.response?.data?.message || err.message,
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-nexus-navy">Create Organization</h2>
          <p className="text-sm text-nexus-slate mt-1">Set up your company's dedicated NEXUS tenant</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Organization / Company Name"
            value={formData.organizationName}
            onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
            placeholder="Acme Global Inc."
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              placeholder="Vikram"
              required
            />
            <Input
              label="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              placeholder="Patel"
              required
            />
          </div>

          <Input
            label="Corporate Email (Admin)"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="admin@acmewidgets.com"
            required
          />

          <Input
            label="Master Password"
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            required
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating Tenant...' : 'Initialize NEXUS Platform'}
          </Button>
        </form>

        <div className="text-center text-xs text-nexus-slate">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-nexus-blue hover:underline">
            Sign in to your organization
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
