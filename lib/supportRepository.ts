import { randomUUID } from "crypto";
import { ensureDatabaseSchema, getSql } from "@/lib/database";

export const SUPPORT_CATEGORIES = [
  "product",
  "billing",
  "college",
  "data-deletion",
  "account"
] as const;

export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number];

export type SupportTicket = {
  reference: string;
  email: string;
  category: SupportCategory;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

export async function createSupportTicket({
  userId,
  email,
  category,
  subject,
  message
}: {
  userId?: string | null;
  email: string;
  category: SupportCategory;
  subject: string;
  message: string;
}) {
  await ensureDatabaseSchema();
  const id = randomUUID();
  const reference = `PS-${id.replace(/-/g, "").slice(0, 10).toUpperCase()}`;
  await getSql().query(
    `INSERT INTO prepsetu_support_tickets (
       id, reference, user_id, email, category, subject, message
     ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [id, reference, userId || null, email, category, subject, message]
  );

  return reference;
}

export function isSupportCategory(value: unknown): value is SupportCategory {
  return typeof value === "string" && SUPPORT_CATEGORIES.includes(value as SupportCategory);
}

export async function readSupportTickets(): Promise<SupportTicket[]> {
  try {
    await ensureDatabaseSchema();
    const rows = (await getSql().query(
      `SELECT reference, email, category, subject, message, status, created_at
       FROM prepsetu_support_tickets
       ORDER BY created_at DESC
       LIMIT 100`
    )) as Array<{
      reference: string;
      email: string;
      category: SupportCategory;
      subject: string;
      message: string;
      status: string;
      created_at: string | Date;
    }>;
    return rows.map((row) => ({
      reference: row.reference,
      email: row.email,
      category: row.category,
      subject: row.subject,
      message: row.message,
      status: row.status,
      createdAt: new Date(row.created_at).toISOString()
    }));
  } catch (error) {
    console.error("Failed to read support tickets", error);
    return [];
  }
}
