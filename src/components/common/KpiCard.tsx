import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'success' | 'warning' | 'critical';
  onClick?: () => void;
}

const ACCENT_STYLES: Record<NonNullable<KpiCardProps['tone']>, string> = {
  neutral: 'bg-[#F4F5F7] text-[#343B46] border-[#E4E7EC]',
  success: 'bg-[#EDF5F0] text-[#245C3E] border-[#CBE2D4]',
  warning: 'bg-[#FDF6EA] text-[#9A5B13] border-[#F0D6A8]',
  critical: 'bg-[#FBF0F0] text-[#9E2A2A] border-[#EAC6C6]',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'neutral',
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full rounded-lg border border-[#E4E7EC] bg-white p-4 text-left transition-colors ${
        onClick ? 'cursor-pointer hover:border-[#C8CFD9] hover:bg-[#FCFCFD]' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-[#5C6470]">{title}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#181B20] tabular-nums">
            {value}
          </p>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${ACCENT_STYLES[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      {subtitle && (
        <p className="mt-2.5 truncate text-xs text-[#5C6470]">{subtitle}</p>
      )}
    </Wrapper>
  );
};
