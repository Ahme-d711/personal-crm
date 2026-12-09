import { getActiveContactOptions } from "@/features/contacts/queries/contact.queries";
import { getDashboardData } from "@/features/dashboard/queries/dashboard.queries";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [data, contacts] = await Promise.all([
    getDashboardData(),
    getActiveContactOptions(),
  ]);

  return <DashboardView data={data} contacts={contacts} />;
}
