export interface NavItem {
  key: "dashboard" | "contacts" | "activities" | "tasks" | "settings";
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { key: "dashboard", href: "/" },
  { key: "contacts", href: "/contacts" },
  { key: "activities", href: "/activities" },
  { key: "tasks", href: "/tasks" },
  { key: "settings", href: "/settings" },
] as const;
