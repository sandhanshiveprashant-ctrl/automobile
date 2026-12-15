import nodemailer from 'nodemailer';
import env from './env.js';
import logger from '../utils/logger.js';

const PLACEHOLDERS = new Set([
  'you@example.com',
  'your-gmail@gmail.com',
  'your-smtp-password',
  'your-16-char-gmail-app-password',
]);

const isReal = (val) => Boolean(val && !PLACEHOLDERS.has(val.trim()));

/** Nodemailer / Gmail SMTP config (requires real SMTP_USER + SMTP_PASS). */
const isConfigured = Boolean(env.SMTP_HOST && isReal(env.SMTP_USER) && isReal(env.SMTP_PASS));

const transporter = isConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

export const mailerReady = Boolean(transporter);

const resolveFrom = () => {
  if (env.MAIL_FROM && !env.MAIL_FROM.includes('@garage.local')) {
    if (!env.MAIL_FROM.includes('<') && isReal(env.SMTP_USER)) {
      return `RonakAutoMobile <${env.MAIL_FROM.trim()}>`;
    }
    return env.MAIL_FROM;
  }
  return isReal(env.SMTP_USER) ? `RonakAutoMobile <${env.SMTP_USER}>` : env.MAIL_FROM;
};

/** Send an email; logs a warning when SMTP is not configured. */
export const sendMail = async ({ to, subject, html, text }) => {
  if (!to || (Array.isArray(to) && !to.length)) return null;
  if (!transporter) {
    logger.warn(`Mailer not configured — skipped email to ${to}: ${subject}`);
    return null;
  }
  const info = await transporter.sendMail({ from: resolveFrom(), to, subject, html, text });
  logger.info(`Email sent: ${info.messageId} → ${Array.isArray(to) ? to.join(', ') : to}`);
  return info;
};

export default transporter;
