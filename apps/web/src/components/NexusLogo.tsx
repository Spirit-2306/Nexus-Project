import React from 'react';

interface NexusLogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
  showTagline?: boolean;
}

export function NexusLogo({ size = 'md', theme = 'dark', showTagline = false }: NexusLogoProps) {
  const iconSizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const isDark = theme === 'dark';

  return (
    <div className="flex items-center gap-3">
      <div className={`flex items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 p-2 text-white shadow-md shadow-indigo-500/25 ${iconSizes[size]}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-full w-full">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      </div>
      <div>
        <div className={`font-bold tracking-tight ${textSizes[size]} ${isDark ? 'text-white' : 'text-slate-900'}`}>
          NEXUS
        </div>
        {showTagline && (
          <div className="text-[10px] font-semibold tracking-wider uppercase text-indigo-400">
            Enterprise Operations
          </div>
        )}
      </div>
    </div>
  );
}
