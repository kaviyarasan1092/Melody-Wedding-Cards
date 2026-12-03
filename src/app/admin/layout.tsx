import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { isAdminEmail } from "@/lib/admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session || !isAdminEmail(session.email)) {
    redirect("/login?next=/admin");
  }

  const user = session;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-navy/10 pb-6">
        <div>
          <h1 className="font-display text-2xl text-navy">Admin Dashboard</h1>
          <p className="text-sm text-navy/60">
            Signed in as {user.email}
          </p>
        </div>
        <nav className="flex gap-4 text-sm font-medium">
          <Link href="/admin/cards" className="text-navy hover:text-vermilion">
            Cards Upload
          </Link>
          <Link href="/" className="text-navy/60 hover:text-vermilion">
            Back to site
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
