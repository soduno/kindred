import "@/scss/components/ui/tab-bar.scss";

interface Tab<T extends string> {
  id: T;
  label: string;
  badge?: number;
}

interface TabBarProps<T extends string> {
  label: string;
  tabs: readonly Tab<T>[];
  selected: T;
  onSelect: (id: T) => void;
  inset?: boolean;
}

export function TabBar<T extends string>({ label, tabs, selected, onSelect, inset = false }: TabBarProps<T>) {
  return (
    <div className="tab_bar" role="tablist" aria-label={label} data-inset={inset}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          className="tab_bar_tab"
          aria-selected={tab.id === selected}
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
          {tab.badge ? <span className="tab_bar_badge">{tab.badge}</span> : null}
        </button>
      ))}
    </div>
  );
}
