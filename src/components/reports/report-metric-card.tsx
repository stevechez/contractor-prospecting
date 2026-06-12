import type React from "react";

export function ReportMetricCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border bg-background/50 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-bold tracking-tight sm:text-3xl">
            {value}
          </p>
        </div>

        {Icon ? (
          <div className="rounded-2xl border bg-card p-2.5">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
        ) : null}
      </div>

      {description ? (
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
