import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  // Configuration for your email provider (e.g., Gmail, SendGrid)
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmailAlert(to: string, subject: string, body: string) {
  try {
    await transporter.sendMail({
      from: '"Dashboard SEO" <no-reply@dashboardseo.com>',
      to,
      subject,
      text: body,
    });
    return { success: true };
  } catch (error) {
    console.error('Failed to send email alert:', error);
    return { success: false, error };
  }
}
