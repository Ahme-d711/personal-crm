import { getActiveContactOptions } from "@/features/contacts/queries/contact.queries";
import { getActiveServiceOptions } from "@/features/services/queries/service.queries";
import { getDashboardData } from "@/features/dashboard/queries/dashboard.queries";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [data, contacts, services] = await Promise.all([
    getDashboardData(),
    getActiveContactOptions(),
    getActiveServiceOptions(),
  ]);

  return <DashboardView data={data} contacts={contacts} services={services} />;
}
