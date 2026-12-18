import nodemailer from 'nodemailer';

export function isSmtpConfigured(env = process.env) {
  return ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASSWORD', 'SMTP_FROM']
    .every(key => Boolean(env[key]?.trim()));
}

export function smtpTransportOptions(env = process.env) {
  const secure = env.SMTP_SECURE.toLowerCase() === 'true';
  return {
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure,
    requireTLS: !secure,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD
    }
  };
}

export async function sendPasswordResetEmail({ to, resetUrl }, env = process.env) {
  if (!isSmtpConfigured(env)) {
    throw new Error('SMTP is not configured');
  }

  const transporter = nodemailer.createTransport(smtpTransportOptions(env));

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: 'Reset your TaskFlow password',
    text: `Use this link within 15 minutes to reset your TaskFlow password: ${resetUrl}`,
    html: `<p>Use this link within 15 minutes to reset your TaskFlow password:</p><p><a href="${resetUrl}">Reset password</a></p>`
  });
}
