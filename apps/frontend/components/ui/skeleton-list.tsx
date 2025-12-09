import "@/scss/components/ui/skeleton-list.scss";

interface SkeletonListProps {
  count: number;
  shape: "card" | "row";
  label: string;
}

/** Placeholder blocks shaped like the content that is loading. */
export function SkeletonList({ count, shape, label }: SkeletonListProps) {
  return (
    <div className="skeleton_list" data-shape={shape} role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no identity of their own.
        <div key={index} className="skeleton_list_item">
          <span className="skeleton_list_avatar" />
          <span className="skeleton_list_lines">
            <span className="skeleton_list_line" />
            <span className="skeleton_list_line" data-short="true" />
          </span>
        </div>
      ))}
    </div>
  );
}
