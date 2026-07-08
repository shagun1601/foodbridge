import { Resend } from 'resend';

let resend;

function mailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function getResend() {
  if (!mailConfigured()) return null;

  if (!resend) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }

  return resend;
}

export async function sendMail({ to, subject, text, html }) {
  const activeResend = getResend();

  const from =
    process.env.MAIL_FROM ||
    'FoodBridge Network <onboarding@resend.dev>';

  if (!activeResend) {
    console.warn('MAIL_DISABLED', { to, subject });
    return { sent: false };
  }

  try {
    const { data, error } = await activeResend.emails.send({
      from,
      to,
      subject,
      text,
      html
    });

    if (error) {
      console.error('MAIL_SEND_FAILED', {
        to,
        subject,
        message: error.message
      });

      return { sent: false, error: 'Email delivery failed' };
    }

    return {
      sent: true,
      messageId: data?.id
    };
  } catch (error) {
    console.error('MAIL_SEND_FAILED', {
      to,
      subject,
      message: error.message
    });

    return { sent: false, error: 'Email delivery failed' };
  }
}