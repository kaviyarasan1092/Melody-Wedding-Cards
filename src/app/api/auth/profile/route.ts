import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getUser, normalizeIndianMobile, updateProfile } from "@/lib/auth/users";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }

  const profile = await getUser(session.email);
  return NextResponse.json({ ok: true, profile });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phoneInput = typeof body.phone === "string" ? body.phone : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 },
    );
  }

  const phone = normalizeIndianMobile(phoneInput);
  if (!phone) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid 10-digit mobile number." },
      { status: 400 },
    );
  }

  if (city.length > 80) {
    return NextResponse.json(
      { ok: false, error: "City name is too long." },
      { status: 400 },
    );
  }

  const profile = await updateProfile(session.email, {
    name,
    phone,
    city: city || null,
  });

  return NextResponse.json({ ok: true, profile });
}
