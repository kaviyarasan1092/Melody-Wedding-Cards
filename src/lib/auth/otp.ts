import { createHash, randomInt } from "crypto";
import { getDb } from "@/lib/mongodb";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

function hashCode(code: string, email: string) {
  return createHash("sha256").update(`${email.toLowerCase()}:${code}`).digest("hex");
}

export function generateOtpCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export async function createOtp(email: string): Promise<string> {
  const db = await getDb();
  const code = generateOtpCode();
  const normalizedEmail = email.toLowerCase().trim();

  await db.collection("otps").deleteMany({ email: normalizedEmail });
  await db.collection("otps").insertOne({
    email: normalizedEmail,
    codeHash: hashCode(code, normalizedEmail),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
    attempts: 0,
    created_at: new Date(),
  });

  return code;
}

export async function verifyOtp(
  email: string,
  code: string,
): Promise<{ ok: true } | { ok: false; reason: "invalid" | "expired" | "too-many-attempts" }> {
  const db = await getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const record = await db.collection("otps").findOne({ email: normalizedEmail });

  if (!record) return { ok: false, reason: "invalid" };
  if (record.expiresAt < new Date()) {
    await db.collection("otps").deleteOne({ _id: record._id });
    return { ok: false, reason: "expired" };
  }
  if (record.attempts >= MAX_ATTEMPTS) {
    await db.collection("otps").deleteOne({ _id: record._id });
    return { ok: false, reason: "too-many-attempts" };
  }

  if (record.codeHash !== hashCode(code, normalizedEmail)) {
    await db
      .collection("otps")
      .updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    return { ok: false, reason: "invalid" };
  }

  await db.collection("otps").deleteOne({ _id: record._id });
  return { ok: true };
}
