import { cn } from "@/lib/utils";

type ActionStatus = "open" | "overdue" | "complete" | "due_soon" | "no_date";

const actionStatusConfig: Record<
  ActionStatus,
  {
    label: string;
    className: string;
  }
> = {
  open: {
    label: "Open",
    className:
      "border-blue-300/70 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
  },
  overdue: {
    label: "Overdue",
    className:
      "border-red-300/70 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300",
  },
  complete: {
    label: "Complete",
    className:
      "border-emerald-300/70 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  due_soon: {
    label: "Due Soon",
    className:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  },
  no_date: {
    label: "No Date",
    className:
      "border-slate-300/70 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300",
  },
};

export function ActionStatusBadge({
  status,
  className,
}: {
  status: ActionStatus;
  className?: string;
}) {
  const config = actionStatusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold leading-none shadow-sm",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
