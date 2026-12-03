import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return transporter;
}

export async function sendOtpEmail(email: string, code: string) {
  const smtp = getTransporter();

  if (!smtp) {
    console.log(`[OTP] SMTP not configured — login code for ${email}: ${code}`);
    return;
  }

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
}
