import { Badge } from '@/components/ui/badge';
import type { CashRequestStatus, PaymentStatus } from '@/gql/type';
import { statusLabel, statusTone } from '@/lib/features/utils/format';
import { cn } from '@/lib/utils';

const TONES = {
  pending: 'bg-[#b7791f]/12 text-[#8a5b12] dark:text-[#e0b060]',
  progress: 'bg-[#2563eb]/12 text-[#1d4ed8] dark:text-[#8ab0ff]',
  good: 'bg-[#15803d]/12 text-[#15803d] dark:text-[#69cd8e]',
  bad: 'bg-[#b91c1c]/12 text-[#b91c1c] dark:text-[#f08a8a]',
  neutral: 'bg-muted text-muted-foreground',
} as const;

export function RTStatusBadge({
  status,
}: {
  status: CashRequestStatus | PaymentStatus;
}) {
  return (
    <Badge
      className={cn(
        'h-auto px-2.5 py-1 text-[12px] font-semibold',
        TONES[statusTone(status)],
      )}
    >
      {statusLabel(status)}
    </Badge>
  );
}
