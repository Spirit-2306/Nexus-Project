import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-nexus-blue/10 text-nexus-blue border border-nexus-blue/20',
        indigo: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
        secondary: 'bg-gray-100 text-gray-700 border border-gray-200',
        success: 'bg-nexus-success/10 text-emerald-700 border border-nexus-success/30',
        warning: 'bg-nexus-warning/15 text-amber-700 border border-nexus-warning/30',
        danger: 'bg-nexus-danger/10 text-red-600 border border-nexus-danger/30',
        outline: 'text-gray-900 border border-gray-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
