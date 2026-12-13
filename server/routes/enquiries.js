import express from 'express';
import nodemailer from 'nodemailer';
import { validateEnquiryPayload } from '../validation/enquiryValidator.js';

const router = express.Router();

// Lightweight in-memory rate limiter (no extra external dependency required)
const ipWindows = new Map();
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip) {
  const maxRequests = Number(process.env.RATE_LIMIT_MAX || 10);
  const now = Date.now();
  const entry = ipWindows.get(ip);

  if (!entry || now > entry.resetAt) {
    ipWindows.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getSmtpTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const recipient = process.env.ENQUIRY_RECIPIENT_EMAIL;

  if (!host || !user || !pass || !recipient) {
    return null;
  }

  return {
    recipient,
    from: process.env.SMTP_FROM || user,
    transporter: nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    }),
  };
}

async function handleSubmission(req, res, variant) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      ok: false,
      delivered: false,
      error: 'Too many enquiries submitted from this address. Please try again in 15 minutes or call +91 9818437138.',
    });
  }

  const validation = validateEnquiryPayload(req.body, variant);
  if (!validation.ok) {
    if (validation.spam) {
      return res.status(400).json({ ok: false, delivered: false, error: 'Invalid submission.' });
    }
    return res.status(422).json({
      ok: false,
      delivered: false,
      error: 'Validation failed. Please check the required fields.',
      errors: validation.errors,
    });
  }

  const mailSetup = getSmtpTransporter();
  if (!mailSetup) {
    return res.status(503).json({
      ok: false,
      delivered: false,
      code: 'SMTP_NOT_CONFIGURED',
      error:
        'SMTP mail credentials are not yet configured on this server. Your enquiry was NOT transmitted automatically.',
    });
  }

  const d = validation.data;
  const subject =
    variant === 'dealer'
      ? `[COLMET Dealer Application] ${d.businessName} — ${d.city}, ${d.state}`
      : `[COLMET ${d.enquiryType}] ${d.name} — ${d.productInterest}`;

  const lines =
    variant === 'dealer'
      ? [
          `Business Name: ${d.businessName}`,
          `Contact Person: ${d.contactPerson}`,
          `Mobile: ${d.phone}`,
          `Email: ${d.email}`,
          `Location: ${d.city}, ${d.state}`,
          `Business Type: ${d.businessType}`,
          `Product Interest: ${d.productInterest}`,
          ``,
          `Message:`,
          d.message,
        ]
      : [
          `Name: ${d.name}`,
          `Company: ${d.company || 'N/A'}`,
          `Enquiry Type: ${d.enquiryType}`,
          `Mobile: ${d.phone}`,
          `Email: ${d.email}`,
          `Product Interest: ${d.productInterest}`,
          ``,
          `Message:`,
          d.message,
        ];

  try {
    await mailSetup.transporter.sendMail({
      from: mailSetup.from,
      to: mailSetup.recipient,
      replyTo: d.email,
      subject,
      text: lines.join('\n'),
    });

    return res.status(200).json({
      ok: true,
      delivered: true,
      message: 'Thank you. Your enquiry has been delivered to Drona Adhesives Private Limited.',
    });
  } catch (err) {
    console.error('SMTP delivery error:', err?.message || err);
    return res.status(502).json({
      ok: false,
      delivered: false,
      error: 'Mail relay error occurred. Please contact +91 9818437138 or email dronaadhesive011@gmail.com directly.',
    });
  }
}

router.post('/enquiry', (req, res) => handleSubmission(req, res, 'contact'));
router.post('/dealer-enquiry', (req, res) => handleSubmission(req, res, 'dealer'));

router.get('/health', (_req, res) => {
  const configured = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.ENQUIRY_RECIPIENT_EMAIL
  );
  res.json({ ok: true, smtpConfigured: configured });
});

export default router;
