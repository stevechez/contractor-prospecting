import { Badge } from "@/components/ui/badge";
import { prospectStatusLabels, type ProspectStatus } from "@/types/prospect";

type ProspectStatusBadgeProps = {
  status: ProspectStatus;
};

export function ProspectStatusBadge({ status }: ProspectStatusBadgeProps) {
  const variant =
    status === "won"
      ? "default"
      : status === "lost"
        ? "destructive"
        : status === "call_booked" || status === "replied"
          ? "secondary"
          : "outline";

  return <Badge variant={variant}>{prospectStatusLabels[status]}</Badge>;
}
