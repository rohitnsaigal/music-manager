import { cn } from "@/lib/utils";
import type { ProjectPriority } from "@music-manager/types";

const PRIORITY_CONFIG: Record<
  ProjectPriority,
  { label: string; color: string }
> = {
  low: { label: "Low", color: "#6b7280" },
  medium: { label: "Medium", color: "#f59e0b" },
  high: { label: "High", color: "#ef4444" },
  urgent: { label: "Urgent", color: "#dc2626" },
};

interface Props {
  priority: ProjectPriority;
  showLabel?: boolean;
  className?: string;
}

export function PriorityIcon({ priority, showLabel, className }: Props) {
  const { label, color } = PRIORITY_CONFIG[priority];
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className="w-2 h-2 rounded-sm flex-shrink-0"
        style={{ backgroundColor: color }}
        title={label}
      />
      {showLabel && (
        <span className="text-xs" style={{ color }}>
          {label}
        </span>
      )}
    </span>
  );
}
