import nodemailer, { type Transporter } from "nodemailer";

declare global {
  var _smtpTransporter: Transporter | undefined;
}

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

// One pooled transporter for the whole server process, like the MongoDB
// client: the SMTP connection (TCP + TLS + login) is opened once and reused
// for every OTP instead of being set up again for each email.
function getTransporter(): Transporter | null {
  if (!isSmtpConfigured()) return null;

  return (global._smtpTransporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    pool: true,
    maxConnections: 2,
    // Fail fast instead of nodemailer's 2-minute defaults when the SMTP
    // server is unreachable (e.g. the host blocks outbound SMTP).
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  }));
}

/** Checks the SMTP login once at server startup and logs the result. */
export async function verifySmtp(): Promise<void> {
  const smtp = getTransporter();
  if (!smtp) {
    console.log("[SMTP] not configured — OTP codes will be printed to the log");
    return;
  }
  const started = Date.now();
  try {
    await smtp.verify();
    console.log(`[SMTP] ready (${process.env.SMTP_HOST}) in ${Date.now() - started}ms`);
  } catch (error) {
    console.error(`[SMTP] verify failed after ${Date.now() - started}ms:`, error);
  }
}

export async function sendOtpEmail(email: string, code: string) {
  const smtp = getTransporter();

  if (!smtp) {
    console.log(`[OTP] SMTP not configured — login code for ${email}: ${code}`);
    return;
  }

  const started = Date.now();
  await smtp.sendMail({
    from: process.env.SMTP_FROM || '"Melody Cards" <no-reply@melodycards.local>',
    to: email,
    subject: "Your Melody Cards sign-in code",
    text: `Your sign-in code is ${code}. It expires in 10 minutes.`,
    html: `
      <div style="font-family: sans-serif; max-width: 420px; margin: auto;">
        <h2 style="color:#3a1538;">Melody Cards</h2>
        <p>Your sign-in code is:</p>
        <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color:#3a1538;">${code}</p>
        <p style="color:#666;">This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>
      </div>
    `,
  });
  console.log(`[OTP] email sent to ${email} in ${Date.now() - started}ms`);
}
