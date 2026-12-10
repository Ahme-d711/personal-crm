import { getActiveServiceOptions } from "@/features/services/queries/service.queries";
import { getPipelineContacts } from "@/features/pipeline/queries/pipeline.queries";
import { PipelineView } from "@/features/pipeline/components/pipeline-view";

export const dynamic = "force-dynamic";

interface PipelinePageProps {
  searchParams: Promise<{
    serviceId?: string;
  }>;
}

export default async function PipelinePage({ searchParams }: PipelinePageProps) {
  const params = await searchParams;
  const serviceId = params.serviceId?.trim() ?? "";

  const [contacts, services] = await Promise.all([
    getPipelineContacts(serviceId || undefined),
    getActiveServiceOptions(),
  ]);

  return (
    <PipelineView
      contacts={contacts}
      services={services}
      initialServiceId={serviceId}
    />
  );
}
