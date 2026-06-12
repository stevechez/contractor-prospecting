import type { ProspectPriority } from "@/types/prospect";
import { cn } from "@/lib/utils";

const priorityConfig: Record<
  ProspectPriority,
  {
    label: string;
    className: string;
    dotClassName: string;
  }
> = {
  high: {
    label: "High",
    className:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    dotClassName: "bg-amber-500",
  },
  medium: {
    label: "Medium",
    className:
      "border-blue-300/70 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
    dotClassName: "bg-blue-500",
  },
  low: {
    label: "Low",
    className:
      "border-slate-300/70 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300",
    dotClassName: "bg-slate-400",
  },
};

export function ProspectPriorityBadge({
  priority,
  className,
}: {
  priority: ProspectPriority;
  className?: string;
}) {
  const config = priorityConfig[priority] ?? {
    label: priority,
    className: "border-border bg-muted text-muted-foreground",
    dotClassName: "bg-muted-foreground",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold leading-none shadow-sm",
        config.className,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClassName)} />
      {config.label}
    </span>
  );
}
