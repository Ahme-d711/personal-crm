import { notFound } from "next/navigation";
import { getContactById } from "@/features/contacts/queries/contact.queries";
import { getActiveServiceOptions } from "@/features/services/queries/service.queries";
import { ContactDetailView } from "@/features/contacts/components/contact-detail-view";

export const dynamic = "force-dynamic";

interface ContactDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ContactDetailPage({ params }: ContactDetailPageProps) {
  const { id } = await params;
  const [contact, services] = await Promise.all([
    getContactById(id),
    getActiveServiceOptions(),
  ]);

  if (!contact) {
    notFound();
  }

  return <ContactDetailView contact={contact} services={services} />;
}
