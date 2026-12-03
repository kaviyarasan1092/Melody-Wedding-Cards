export function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase());
}

/**
 * Client-side only: controls whether the "Admin" link is shown.
 * Not a security boundary — real enforcement is server-side (isAdminEmail),
 * checked again on every admin server action.
 */
export function isAdminEmailClient(email: string | null | undefined): boolean {
  if (!email) return false;
  const emails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return emails.includes(email.toLowerCase());
}
