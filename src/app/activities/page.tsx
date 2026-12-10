import { getActiveContactOptions } from "@/features/contacts/queries/contact.queries";
import { getActivities } from "@/features/activities/queries/activity.queries";
import {
  ACTIVITY_TYPES,
  type ActivityTypeValue,
} from "@/features/activities/schemas/activity.schema";
import {
  ACTIVITY_DATE_RANGES,
  type ActivityDateRange,
} from "@/features/activities/types/activity.types";
import { ActivitiesView } from "@/features/activities/components/activities-view";

export const dynamic = "force-dynamic";

interface ActivitiesPageProps {
  searchParams: Promise<{
    type?: string;
    contactId?: string;
    range?: string;
    from?: string;
    to?: string;
  }>;
}

export default async function ActivitiesPage({ searchParams }: ActivitiesPageProps) {
  const params = await searchParams;
  const type: ActivityTypeValue | "ALL" =
    params.type && (ACTIVITY_TYPES as readonly string[]).includes(params.type)
      ? (params.type as ActivityTypeValue)
      : "ALL";
  const contactId = params.contactId?.trim() ?? "";
  const range: ActivityDateRange =
    params.range && (ACTIVITY_DATE_RANGES as readonly string[]).includes(params.range)
      ? (params.range as ActivityDateRange)
      : "all";
  const from = params.from?.trim() ?? "";
  const to = params.to?.trim() ?? "";

  const [activities, contacts] = await Promise.all([
    getActivities({
      type,
      contactId: contactId || undefined,
      range,
      from: from || undefined,
      to: to || undefined,
    }),
    getActiveContactOptions(),
  ]);

  return (
    <ActivitiesView
      activities={activities}
      contacts={contacts}
      initialType={type}
      initialContactId={contactId}
      initialRange={range}
      initialFrom={from}
      initialTo={to}
    />
  );
}
