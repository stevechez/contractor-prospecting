import { CheckCircle2 } from "lucide-react";

export function ProspectSignalList({
  reasons,
  max = 4,
}: {
  reasons: string[];
  max?: number;
}) {
  if (!reasons.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No strong buying signals yet.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {reasons.slice(0, max).map((reason) => (
        <li
          key={reason}
          className="flex items-start gap-2 text-sm text-muted-foreground"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>{reason}</span>
        </li>
      ))}
    </ul>
  );
}
