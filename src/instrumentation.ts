// Next.js calls register() once when the server starts (`next dev` locally,
// `next start` on Railway), before it handles any request.
export async function register() {
  // The MongoDB driver needs Node.js; skip the Edge runtime.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { connectDb } = await import("@/lib/mongodb");
  const { verifySmtp } = await import("@/lib/auth/mailer");

  // Not awaited: logs whether SMTP login works without delaying startup.
  void verifySmtp();

  try {
    await connectDb();
  } catch {
    // Already logged in lib/mongodb. Keep the server up; the next request
    // that needs the database will try to connect again.
  }
}
