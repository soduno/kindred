import { Icon } from "@/components/ui/icon";
import "@/scss/components/ui/brand-mark.scss";

export function BrandMark() {
  return (
    <span className="brand_mark">
      <Icon name="logo" size="xl" />
      <span className="brand_mark_name">Kindred</span>
    </span>
  );
}
