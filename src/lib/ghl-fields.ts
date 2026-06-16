import type { FieldType } from "./types";

export interface PresetField {
  key: string;
  label: string;
  sample: string;
  type: FieldType;
}

export interface PresetGroup {
  id: string;
  label: string;
  description: string;
  fields: PresetField[];
}

/**
 * Common Go High Level field/value pairs, grouped the way a GHL builder thinks
 * about them. Sending a rich sample payload is what lets GHL's Inbound Webhook
 * trigger "capture" the fields so they can be mapped inside a workflow.
 *
 * Keys use GHL's snake_case contact convention. Sample values are realistic but
 * obviously fake so they're safe to fire at a live workflow while testing.
 */
export const PRESET_GROUPS: PresetGroup[] = [
  {
    id: "contact",
    label: "Contact",
    description: "Standard GHL contact fields.",
    fields: [
      { key: "first_name", label: "First Name", sample: "John", type: "text" },
      { key: "last_name", label: "Last Name", sample: "Doe", type: "text" },
      { key: "full_name", label: "Full Name", sample: "John Doe", type: "text" },
      { key: "email", label: "Email", sample: "john.doe@example.com", type: "text" },
      { key: "phone", label: "Phone", sample: "+15551234567", type: "text" },
      { key: "contact_id", label: "Contact ID", sample: "ocQHyuzHvysMo5N5VsXc", type: "text" },
      { key: "date_of_birth", label: "Date of Birth", sample: "1990-04-12", type: "text" },
      { key: "company_name", label: "Company Name", sample: "Acme Corp", type: "text" },
      { key: "tags", label: "Tags", sample: "lead, webhook-test", type: "text" },
      { key: "source", label: "Source", sample: "GHL Hooker", type: "text" },
      { key: "timezone", label: "Timezone", sample: "America/New_York", type: "text" },
      { key: "dnd", label: "Do Not Disturb", sample: "false", type: "boolean" },
    ],
  },
  {
    id: "address",
    label: "Address",
    description: "Postal address and web fields.",
    fields: [
      { key: "address1", label: "Address Line 1", sample: "123 Main St", type: "text" },
      { key: "city", label: "City", sample: "San Francisco", type: "text" },
      { key: "state", label: "State", sample: "CA", type: "text" },
      { key: "postal_code", label: "Postal Code", sample: "94105", type: "text" },
      { key: "country", label: "Country", sample: "US", type: "text" },
      { key: "website", label: "Website", sample: "https://example.com", type: "text" },
    ],
  },
  {
    id: "opportunity",
    label: "Opportunity",
    description: "Pipeline / opportunity fields.",
    fields: [
      { key: "opportunity_name", label: "Opportunity Name", sample: "Website Inquiry", type: "text" },
      { key: "pipeline_id", label: "Pipeline ID", sample: "8YbELvY9D5Rfk1 example", type: "text" },
      { key: "pipeline_stage", label: "Pipeline Stage", sample: "New Lead", type: "text" },
      { key: "status", label: "Status", sample: "open", type: "text" },
      { key: "monetary_value", label: "Monetary Value", sample: "1000", type: "number" },
      { key: "assigned_to", label: "Assigned To", sample: "user_abc123", type: "text" },
    ],
  },
  {
    id: "account",
    label: "Account",
    description: "Location / user identifiers.",
    fields: [
      { key: "location_id", label: "Location ID", sample: "ve9EPM428h8vShlRW1KT", type: "text" },
      { key: "calendar_id", label: "Calendar ID", sample: "BqTwX8QFwXzpegMve9EQ", type: "text" },
      { key: "user_id", label: "User ID", sample: "1mEnQ8jZ3hVk3pRexample", type: "text" },
    ],
  },
];

/** Flattened lookup of every preset field keyed by its GHL key. */
export const PRESET_FIELD_BY_KEY: Record<string, PresetField> = Object.fromEntries(
  PRESET_GROUPS.flatMap((g) => g.fields).map((f) => [f.key, f]),
);

/**
 * The default starter set shown on first load — a sensible "GHL contact"
 * payload that gets a workflow's Inbound Webhook trigger mapping immediately.
 */
export const DEFAULT_FIELD_KEYS = [
  "first_name",
  "last_name",
  "email",
  "phone",
  "tags",
  "source",
];
