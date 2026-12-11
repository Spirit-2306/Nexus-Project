import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth.store';
import { Shield, Lock, BellRing } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-nexus-navy">System Settings & Profile</h1>
        <p className="text-sm text-nexus-slate">Configure your tenant environment and individual preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="h-5 w-5 text-nexus-blue" />
            Profile Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" defaultValue={user?.firstName} disabled />
            <Input label="Last Name" defaultValue={user?.lastName} disabled />
          </div>
          <Input label="Email Address" defaultValue={user?.email} disabled />
          <Input label="Designation / Role" defaultValue={user?.role} disabled />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Lock className="h-5 w-5 text-nexus-blue" />
            Security & Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-gray-500">
            Multi-factor authentication (MFA) and SSO are managed centrally via organization Active Directory.
          </p>
          <Button variant="outline" size="sm">
            Rotate Session Tokens
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
