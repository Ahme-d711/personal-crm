import { getContacts } from "@/features/contacts/queries/contact.queries";
import { getActiveServiceOptions } from "@/features/services/queries/service.queries";
import { ContactsView } from "@/features/contacts/components/contacts-view";

export const dynamic = "force-dynamic";

interface ContactsPageProps {
  searchParams: Promise<{
    search?: string;
    company?: string;
    status?: string;
    page?: string;
  }>;
}

export default async function ContactsPage({ searchParams }: ContactsPageProps) {
  const params = await searchParams;
  const status = params.status === "archived" ? "archived" : "active";
  const search = params.search?.trim() ?? "";
  const company = params.company?.trim() ?? "";
  const page = Number.parseInt(params.page ?? "1", 10);

  const [data, services] = await Promise.all([
    getContacts({
      status,
      search,
      company,
      page: Number.isNaN(page) ? 1 : page,
    }),
    getActiveServiceOptions(),
  ]);

  return (
    <ContactsView
      data={data}
      services={services}
      initialStatus={status}
      initialSearch={search}
      initialCompany={company}
    />
  );
}
