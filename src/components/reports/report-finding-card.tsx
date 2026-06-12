import { AlertTriangle, CheckCircle2 } from "lucide-react";

export function ReportFindingCard({
  title,
  value,
  tone = "neutral",
}: {
  title: string;
  value: string | null | undefined;
  tone?: "neutral" | "warning" | "positive";
}) {
  const Icon = tone === "positive" ? CheckCircle2 : AlertTriangle;

  const iconClass =
    tone === "positive"
      ? "text-emerald-600 dark:text-emerald-300"
      : tone === "warning"
        ? "text-amber-600 dark:text-amber-300"
        : "text-muted-foreground";

  return (
    <div className="rounded-2xl border bg-background/50 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl border bg-card p-2">
          <Icon className={`h-4 w-4 ${iconClass}`} />
        </div>

        <div>
          <h3 className="font-semibold tracking-tight">{title}</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
            {value || "No finding recorded yet."}
          </p>
        </div>
      </div>
    </div>
  );
}
