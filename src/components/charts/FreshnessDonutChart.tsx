import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { FreshnessStatus } from '../../types';

export interface FreshnessSlice {
  name: FreshnessStatus;
  value: number;
}

const SLICE_COLORS: Record<FreshnessStatus, string> = {
  Fresh: '#245C3E',
  Good: '#4F8A6B',
  Warning: '#C88228',
  Critical: '#C94A4A',
  Expired: '#6E1E1E',
};

interface FreshnessDonutChartProps {
  data: FreshnessSlice[];
  height?: number;
}

export const FreshnessDonutChart: React.FC<FreshnessDonutChartProps> = ({
  data,
  height = 220,
}) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="w-full sm:w-1/2" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="58%"
              outerRadius="84%"
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={SLICE_COLORS[entry.name]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E4E7EC',
                borderRadius: '6px',
                fontSize: '12px',
              }}
              formatter={(value) => [`${value} batches`, 'Count']}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full sm:w-1/2 space-y-2">
        {data.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <div key={slice.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: SLICE_COLORS[slice.name] }}
                />
                <span className="font-medium text-[#343B46]">{slice.name}</span>
              </div>
              <div className="flex items-center gap-2 tabular-nums">
                <span className="font-semibold text-[#181B20]">{slice.value}</span>
                <span className="w-9 text-right text-[#8B95A5]">{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
