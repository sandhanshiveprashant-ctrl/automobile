import nodemailer from 'nodemailer';
import env from './env.js';
import logger from '../utils/logger.js';

/** Nodemailer / email service config. */
const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

export const mailerReady = Boolean(transporter);

/** Send an email; no-ops with a warning when SMTP is not configured. */
export const sendMail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    logger.warn(`Mailer not configured — skipped email to ${to}: ${subject}`);
    return null;
  }
  const info = await transporter.sendMail({ from: env.MAIL_FROM, to, subject, html, text });
  logger.info(`Email sent: ${info.messageId} → ${to}`);
  return info;
};

export default transporter;
