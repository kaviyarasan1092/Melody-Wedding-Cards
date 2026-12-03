import { getDb } from "@/lib/mongodb";

export type UserProfile = {
  email: string;
  name: string | null;
  phone: string | null;
  city: string | null;
};

type UserDoc = UserProfile & {
  created_at: Date;
  updated_at: Date;
  last_login_at: Date;
};

function normalizeEmail(email: string) {
  return email.toLowerCase().trim();
}

function toProfile(doc: Partial<UserDoc> & { email: string }): UserProfile {
  return {
    email: doc.email,
    name: doc.name ?? null,
    phone: doc.phone ?? null,
    city: doc.city ?? null,
  };
}

export function isProfileComplete(profile: UserProfile | null): boolean {
  return Boolean(profile?.name && profile?.phone);
}

export async function getUser(email: string): Promise<UserProfile | null> {
  const db = await getDb();
  const doc = await db
    .collection<UserDoc>("users")
    .findOne({ email: normalizeEmail(email) });
  return doc ? toProfile(doc) : null;
}

/** Creates the user on first sign-in, and records the login time. */
export async function recordLogin(email: string): Promise<UserProfile> {
  const db = await getDb();
  const now = new Date();
  const doc = await db.collection<UserDoc>("users").findOneAndUpdate(
    { email: normalizeEmail(email) },
    {
      $set: { last_login_at: now },
      $setOnInsert: {
        name: null,
        phone: null,
        city: null,
        created_at: now,
        updated_at: now,
      },
    },
    { upsert: true, returnDocument: "after" },
  );
  return toProfile(doc ?? { email: normalizeEmail(email) });
}

export async function updateProfile(
  email: string,
  fields: { name: string; phone: string; city: string | null },
): Promise<UserProfile> {
  const db = await getDb();
  const doc = await db.collection<UserDoc>("users").findOneAndUpdate(
    { email: normalizeEmail(email) },
    {
      $set: { ...fields, updated_at: new Date() },
      $setOnInsert: { created_at: new Date(), last_login_at: new Date() },
    },
    { upsert: true, returnDocument: "after" },
  );
  return toProfile(doc ?? { email: normalizeEmail(email), ...fields });
}

/** Accepts "98765 43210", "+91 98765 43210", "098765 43210" → "9876543210". */
export function normalizeIndianMobile(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
