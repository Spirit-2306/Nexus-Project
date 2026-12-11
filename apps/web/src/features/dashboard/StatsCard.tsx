import React from 'react';
import { Card } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'blue' | 'green' | 'amber' | 'red';
}

export function StatsCard({ title, value, subtitle, icon: Icon, variant = 'blue' }: StatsCardProps) {
  const styles = {
    blue: { bg: 'bg-blue-50', text: 'text-nexus-blue', border: 'border-blue-100' },
    green: { bg: 'bg-emerald-50', text: 'text-nexus-success', border: 'border-emerald-100' },
    amber: { bg: 'bg-amber-50', text: 'text-nexus-warning', border: 'border-amber-100' },
    red: { bg: 'bg-red-50', text: 'text-nexus-danger', border: 'border-red-100' },
  };

  const style = styles[variant];

  return (
    <Card className="p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-nexus-slate">{title}</p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-nexus-navy">{value}</h3>
          {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className={`rounded-xl p-3.5 ${style.bg} ${style.border} border`}>
          <Icon className={`h-6 w-6 ${style.text}`} />
        </div>
      </div>
    </Card>
  );
}
