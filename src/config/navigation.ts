export interface NavItem {
  key:
    | "dashboard"
    | "pipeline"
    | "contacts"
    | "services"
    | "activities"
    | "tasks"
    | "settings";
  href: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { key: "dashboard", href: "/" },
  { key: "pipeline", href: "/pipeline" },
  { key: "contacts", href: "/contacts" },
  { key: "services", href: "/services" },
  { key: "activities", href: "/activities" },
  { key: "tasks", href: "/tasks" },
  { key: "settings", href: "/settings" },
] as const;
