import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@music-manager/types";
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from "@music-manager/types";

interface Props {
  status: ProjectStatus;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  const color = PROJECT_STATUS_COLORS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-md",
        className
      )}
      style={{
        backgroundColor: color + "22",
        color,
        border: `1px solid ${color}44`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: color }}
      />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}
