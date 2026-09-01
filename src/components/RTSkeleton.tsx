import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function RTSkeleton({
  className = 'h-4 w-full',
}: {
  className?: string;
}) {
  return <Skeleton aria-hidden className={cn('block', className)} />;
}

export function RTTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 p-4" aria-hidden>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4">
          <RTSkeleton className="size-10 rounded-full" />
          <RTSkeleton className="h-4 flex-1" />
          <RTSkeleton className="h-4 w-24" />
          <RTSkeleton className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}
