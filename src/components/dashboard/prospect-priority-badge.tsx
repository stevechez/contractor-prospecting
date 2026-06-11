import { Badge } from "@/components/ui/badge";
import {
  prospectPriorityLabels,
  type ProspectPriority,
} from "@/types/prospect";

type ProspectPriorityBadgeProps = {
  priority: ProspectPriority;
};

export function ProspectPriorityBadge({
  priority,
}: ProspectPriorityBadgeProps) {
  const variant = priority === "high" ? "default" : "outline";

  return <Badge variant={variant}>{prospectPriorityLabels[priority]}</Badge>;
}
