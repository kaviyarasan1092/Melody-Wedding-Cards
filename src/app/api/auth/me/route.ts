import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getUser } from "@/lib/auth/users";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ email: null });

  const profile = await getUser(session.email);
  return NextResponse.json({
    email: session.email,
    name: profile?.name ?? null,
    phone: profile?.phone ?? null,
    city: profile?.city ?? null,
  });
}
