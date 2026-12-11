import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth.store';
import { useToast } from '@/components/ui/toast';
import { NexusLogo } from '@/components/NexusLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@acme.com');
  const [password, setPassword] = useState('nexus123');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast({ title: 'Welcome back!', description: 'Logged into NEXUS workspace', type: 'success' });
      navigate('/dashboard');
    } catch (err: any) {
      toast({
        title: 'Authentication Failed',
        description: err.response?.data?.message || err.message || 'Invalid credentials',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (quickEmail: string) => {
    setEmail(quickEmail);
    setPassword('nexus123');
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="lg:hidden flex justify-center mb-4">
          <NexusLogo size="md" theme="light" />
        </div>

        <div>
          <h2 className="text-2xl font-bold tracking-tight text-nexus-navy">Welcome to NEXUS</h2>
          <p className="text-sm text-nexus-slate mt-1">Sign in with your enterprise credentials</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Corporate Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="username@company.com"
            required
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Authenticating...' : 'Sign In to Portal'}
          </Button>
        </form>

        {/* Quick Demo Switcher */}
        <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            1-Click Demo Accounts (Password: nexus123)
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@acme.com')}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              👑 IT Admin
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('support@acme.com')}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              🛠️ IT Support
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('manager@acme.com')}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              📊 Management
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('rahul@acme.com')}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
            >
              👤 Employee (Rahul)
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-nexus-slate">
          Need an organization account?{' '}
          <Link to="/register" className="font-semibold text-nexus-blue hover:underline">
            Register new tenant
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
