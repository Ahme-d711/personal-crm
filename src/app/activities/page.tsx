import { getActiveContactOptions } from "@/features/contacts/queries/contact.queries";
import { getActivities } from "@/features/activities/queries/activity.queries";
import {
  ACTIVITY_TYPES,
  type ActivityTypeValue,
} from "@/features/activities/schemas/activity.schema";
import { ActivitiesView } from "@/features/activities/components/activities-view";

interface ActivitiesPageProps {
  searchParams: Promise<{
    type?: string;
    contactId?: string;
  }>;
}

export default async function ActivitiesPage({ searchParams }: ActivitiesPageProps) {
  const params = await searchParams;
  const type: ActivityTypeValue | "ALL" =
    params.type && (ACTIVITY_TYPES as readonly string[]).includes(params.type)
      ? (params.type as ActivityTypeValue)
      : "ALL";
  const contactId = params.contactId?.trim() ?? "";

  const [activities, contacts] = await Promise.all([
    getActivities({ type, contactId: contactId || undefined }),
    getActiveContactOptions(),
  ]);

  return (
    <ActivitiesView
      activities={activities}
      contacts={contacts}
      initialType={type}
      initialContactId={contactId}
    />
  );
}
