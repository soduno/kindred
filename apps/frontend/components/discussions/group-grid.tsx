"use client";

import { GroupCard } from "@/components/discussions/group-card";
import { FilterChips } from "@/components/ui/filter-chips";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useGroupGrid } from "@/hooks/discussions/use-group-grid";
import type { GroupCategory } from "@/types/discussions";
import "@/scss/components/discussions/group-grid.scss";

interface GroupGridProps {
  search: string;
  category: GroupCategory | "all";
  onCategoryChange: (category: GroupCategory | "all") => void;
}

export function GroupGrid({ search, category, onCategoryChange }: GroupGridProps) {
  const grid = useGroupGrid(search, category);

  return (
    <div className="group_grid">
      <FilterChips label="Categories" chips={grid.categories} selected={category} onSelect={onCategoryChange} />
      {grid.loading && <SkeletonList count={4} shape="card" label="Loading groups" />}
      {grid.empty && <p className="group_grid_empty">No groups match your search.</p>}
      <div className="group_grid_cards">
        {grid.groups.map((group) => (
          <GroupCard key={group.id} group={group} onToggleMembership={grid.onToggleMembership} />
        ))}
      </div>
    </div>
  );
}
