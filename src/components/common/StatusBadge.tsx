import React from 'react';

type BadgeTone = 'success' | 'sage' | 'warning' | 'critical' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-[#EDF5F0] text-[#21543A] border-[#C4DFCE]',
  sage: 'bg-[#F1F5F3] text-[#355E4B] border-[#D3E0D9]',
  warning: 'bg-[#FDF6EA] text-[#965910] border-[#F0D6A8]',
  critical: 'bg-[#FBF0F0] text-[#9E2A2A] border-[#EAC6C6]',
  neutral: 'bg-[#F2F4F7] text-[#475467] border-[#D0D5DD]',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-[#2E6F4E]',
  sage: 'bg-[#487A62]',
  warning: 'bg-[#C47619]',
  critical: 'bg-[#C13737]',
  neutral: 'bg-[#667085]',
};

function resolveTone(label: string): BadgeTone {
  switch (label) {
    case 'Fresh':
    case 'Normal':
    case 'In Stock':
    case 'Available':
    case 'Dispatched':
    case 'Low':
    case 'Standard':
      return 'success';
    case 'Good':
    case 'Prioritized':
      return 'sage';
    case 'Warning':
    case 'Low Stock':
    case 'Expiring':
    case 'Medium':
    case 'High':
    case 'Maintenance':
      return 'warning';
    case 'Critical':
    case 'Expired':
    case 'Very Low':
    case 'Out of Stock':
    case 'Urgent':
    case 'Hold':
    case 'Quarantined':
      return 'critical';
    default:
      return 'neutral';
  }
}

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  withDot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone,
  withDot = true,
  className = '',
}) => {
  const resolved = tone ?? resolveTone(label);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_CLASSES[resolved]} ${className}`}
    >
      {withDot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[resolved]}`} />}
      {label}
    </span>
  );
};
