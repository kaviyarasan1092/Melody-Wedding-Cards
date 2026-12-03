import { NextResponse } from "next/server";
import { verifyOtp } from "@/lib/auth/otp";
import { createSession } from "@/lib/auth/session";
import { isProfileComplete, recordLogin } from "@/lib/auth/users";

const REASON_MESSAGES: Record<string, string> = {
  invalid: "Incorrect code. Please try again.",
  expired: "This code has expired. Request a new one.",
  "too-many-attempts": "Too many attempts. Request a new code.",
};

export async function POST(request: Request) {
  const { email, code } = await request.json();

  if (typeof email !== "string" || typeof code !== "string") {
    return NextResponse.json(
      { ok: false, error: "Missing email or code." },
      { status: 400 },
    );
  }

  const result = await verifyOtp(email, code);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: REASON_MESSAGES[result.reason] },
      { status: 400 },
    );
  }

  const normalizedEmail = email.toLowerCase().trim();
  await createSession(normalizedEmail);
  const profile = await recordLogin(normalizedEmail);

  return NextResponse.json({
    ok: true,
    needsProfile: !isProfileComplete(profile),
    profile,
  });
}
