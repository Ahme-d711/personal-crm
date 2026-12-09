import { notFound } from "next/navigation";
import { getContactById } from "@/features/contacts/queries/contact.queries";
import { ContactDetailView } from "@/features/contacts/components/contact-detail-view";

interface ContactDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ContactDetailPage({ params }: ContactDetailPageProps) {
  const { id } = await params;
  const contact = await getContactById(id);

  if (!contact) {
    notFound();
  }

  return <ContactDetailView contact={contact} />;
}
