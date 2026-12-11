import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface TicketChartProps {
  data: { status: string; count: number }[];
}

export function TicketChart({ data }: TicketChartProps) {
  const chartData = data.map((d) => ({
    name: d.status.replace('_', ' '),
    tickets: d.count,
  }));

  return (
    <div className="h-72 w-full pt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
          <YAxis stroke="#64748B" fontSize={11} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#101828',
              borderRadius: '8px',
              border: 'none',
              color: '#FFFFFF',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="tickets" fill="#2563EB" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
