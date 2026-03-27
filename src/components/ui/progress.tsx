import { cn } from "@/utils/cn";

interface ProgressProps {
  value: number;
  className?: string;
}

/**
 * Lightweight progress bar used for extraction and pipeline status.
 */
export function Progress({ value, className }: ProgressProps) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-slate-800", className)}>
      <div
        className="h-full bg-cyan-400 transition-all duration-300"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
