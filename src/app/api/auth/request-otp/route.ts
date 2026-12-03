import { NextResponse, after } from "next/server";
import { createOtp } from "@/lib/auth/otp";
import { sendOtpEmail } from "@/lib/auth/mailer";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const started = Date.now();
  const { email } = await request.json();

  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const code = await createOtp(email);
  console.log(`[OTP] code stored for ${email} in ${Date.now() - started}ms`);

  // Send the email after the response, so the user isn't kept waiting on
  // the SMTP server. The code is already saved, so verification works as
  // soon as the email arrives.
  after(async () => {
    try {
      await sendOtpEmail(email, code);
    } catch (error) {
      console.error(`[OTP] email to ${email} failed:`, error);
    }
  });

  return NextResponse.json({ ok: true });
}
