import type { Tag } from "@music-manager/types";

interface Props {
  tag: Tag;
}

export function TagPill({ tag }: Props) {
  return (
    <span
      className="inline-flex items-center text-xs px-1.5 py-0.5 rounded-md font-medium"
      style={{
        backgroundColor: tag.color + "22",
        color: tag.color,
        border: `1px solid ${tag.color}44`,
      }}
    >
      {tag.name}
    </span>
  );
}
