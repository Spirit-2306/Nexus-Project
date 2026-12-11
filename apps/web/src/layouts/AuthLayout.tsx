import React from 'react';
import { NexusLogo } from '@/components/NexusLogo';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-nexus-navy via-[#1E293B] to-[#0F172A] text-white">
      {/* Left panel - brand presentation */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-700/20 via-transparent to-transparent pointer-events-none" />
        <NexusLogo size="lg" theme="dark" showTagline />

        <div className="space-y-6 max-w-md relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 border border-blue-500/20">
            Enterprise IT Operations & Service Desk 2.0
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            One Platform. <br />
            <span className="text-nexus-blue">Complete IT Control.</span>
          </h1>
          <p className="text-nexus-slate text-sm leading-relaxed">
            Unify incident helpdesk, device lifecycle inventory, automated employee onboarding, SLA policy tracking, and AI-powered troubleshooting in a single corporate workspace.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10 text-xs text-gray-300">
            <div>
              <p className="font-bold text-white text-base">99.4%</p>
              <p className="text-nexus-slate">SLA Target Resolution</p>
            </div>
            <div>
              <p className="font-bold text-white text-base">&lt; 15 min</p>
              <p className="text-nexus-slate">Critical Incident Response</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-nexus-slate">
          © 2026 NEXUS Service Management Platform. Enterprise Grade Security.
        </p>
      </div>

      {/* Right panel - auth form container */}
      <div className="flex flex-1 items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-gray-900 shadow-2xl">
          {children}
        </div>
      </div>
    </div>
  );
}
