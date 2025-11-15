"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import { useMenu } from "@/hooks/dom/use-menu";
import "@/scss/components/ui/menu-button.scss";

export interface MenuItem {
  id: string;
  label: string;
  icon: IconName;
  danger?: boolean;
  onSelect: () => void;
}

interface MenuButtonProps {
  label: string;
  items: MenuItem[];
  trigger?: ReactNode;
  align?: "start" | "end";
}

/** A button that opens a small menu of actions; closes on choice, outside press or Escape. */
export function MenuButton({ label, items, trigger, align = "end" }: MenuButtonProps) {
  const menu = useMenu();

  return (
    <div className="menu_button" ref={menu.ref}>
      <button
        type="button"
        className="menu_button_trigger"
        data-custom={trigger ? "true" : undefined}
        aria-label={trigger ? undefined : label}
        aria-haspopup="menu"
        aria-expanded={menu.open}
        aria-controls={menu.menuId}
        onClick={menu.toggle}
      >
        {trigger ?? <Icon name="more" size="sm" />}
      </button>
      {menu.open && (
        <div id={menu.menuId} className="menu_button_list" role="menu" aria-label={label} data-align={align}>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="menu_button_item"
              data-danger={item.danger}
              onClick={() => {
                item.onSelect();
                menu.close();
              }}
            >
              <Icon name={item.icon} size="sm" />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
