import { Badge, type BadgeVariant } from "#/components/ui/badge";
import type { BagStatus, BagStatusKind } from "#/lib/checklist";

import { statusLabel } from "./format";

const STATUS_BADGE = {
  "not-started": "secondary",
  "in-progress": "info",
  complete: "success",
  missing: "danger",
} as const satisfies Record<BagStatusKind, BadgeVariant>;

export function BagStatusBadge({
  status,
  bagName,
  className,
}: {
  status: BagStatus;
  bagName: string;
  className?: string;
}) {
  return (
    <Badge
      variant={STATUS_BADGE[status.kind]}
      className={className}
      data-testid={`bag-status-${bagName}`}
      data-status={status.kind}
    >
      {statusLabel(status)}
    </Badge>
  );
}
