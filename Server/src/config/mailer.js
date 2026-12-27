import nodemailer from 'nodemailer'

let cachedTransporter = null

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, EMAIL_USER, EMAIL_PASS } = process.env
  if (!SMTP_HOST || !EMAIL_USER || !EMAIL_PASS) {
    return null
  }

  if (!cachedTransporter) {
    const port = Number(SMTP_PORT) || 465
    cachedTransporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS,
      },
    })
  }

  return cachedTransporter
}

/**
 * Best-effort asynchronous email sender.
 * Failures are logged and never allowed to fail the HTTP request.
 */
export async function sendEmail({ to, subject, text, html }) {
  try {
    const transporter = getTransporter()
    if (!transporter) {
      console.info(`[mailer] SMTP not configured — skipped email to ${to}: "${subject}"`)
      return { skipped: true }
    }

    const info = await transporter.sendMail({
      from: `"TalentBridgeLK" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    })

    return { sent: true, messageId: info.messageId }
  } catch (err) {
    console.warn(`[mailer] Failed to send email to ${to}: ${err.message}`)
    return { sent: false, error: err.message }
  }
}
