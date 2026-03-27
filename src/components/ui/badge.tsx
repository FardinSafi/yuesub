import { cn } from "@/utils/cn";

interface BadgeProps extends React.ComponentProps<"span"> {
  tone?: "default" | "warning" | "error";
}

/**
 * Semantic badge used to label status levels.
 */
export function Badge({ tone = "default", className, ...props }: BadgeProps) {
  const toneClass =
    tone === "warning"
      ? "bg-amber-500/20 text-amber-300 border-amber-400/30"
      : tone === "error"
        ? "bg-rose-500/20 text-rose-300 border-rose-400/30"
        : "bg-cyan-500/20 text-cyan-200 border-cyan-400/30";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        toneClass,
        className,
      )}
      {...props}
    />
  );
}
