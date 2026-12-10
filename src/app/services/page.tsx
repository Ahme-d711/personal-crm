import { getServices } from "@/features/services/queries/service.queries";
import { ServicesView } from "@/features/services/components/services-view";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await getServices();
  return <ServicesView services={services} />;
}
