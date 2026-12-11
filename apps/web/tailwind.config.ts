import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'nexus-navy': '#0F172A',
        'nexus-blue': '#4F46E5',
        'nexus-blue-hover': '#4338CA',
        'nexus-blue-light': '#EEF2FF',
        'nexus-slate': '#64748B',
        'nexus-success': '#10B981',
        'nexus-warning': '#F59E0B',
        'nexus-danger': '#EF4444',
        'nexus-cloud': '#F8FAFC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        button: '8px',
        input: '8px',
      },
      spacing: {
        sidebar: '250px',
        'sidebar-collapsed': '72px',
        topbar: '64px',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        'card-lg': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
      },
    },
  },
  plugins: [],
};

export default config;
