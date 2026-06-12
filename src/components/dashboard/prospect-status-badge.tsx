import type { ProspectStatus } from "@/types/prospect";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  ProspectStatus,
  {
    label: string;
    className: string;
  }
> = {
  new: {
    label: "New",
    className:
      "border-slate-300/70 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300",
  },
  researched: {
    label: "Researched",
    className:
      "border-blue-300/70 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300",
  },
  audited: {
    label: "Audited",
    className:
      "border-violet-300/70 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300",
  },
  contacted: {
    label: "Contacted",
    className:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  },
  replied: {
    label: "Replied",
    className:
      "border-emerald-300/70 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  },
  call_booked: {
    label: "Call Booked",
    className:
      "border-green-300/70 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950/50 dark:text-green-300",
  },
  won: {
    label: "Won",
    className:
      "border-emerald-400/70 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200",
  },
  lost: {
    label: "Lost",
    className:
      "border-red-300/70 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300",
  },
};

export function ProspectStatusBadge({
  status,
  className,
}: {
  status: ProspectStatus;
  className?: string;
}) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "border-border bg-muted text-muted-foreground",
  };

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
