import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import nodemailer from "nodemailer";

const PORT = Number(process.env.PORT ?? 3001);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP configuration is incomplete. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in backend/.env."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

async function sendViaResendApi(params: {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set.");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      reply_to: params.replyTo,
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errText}`);
  }
}

async function sendViaBrevoApi(params: {
  fromEmail: string;
  fromName: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error("BREVO_API_KEY is not set.");

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { email: params.fromEmail, name: params.fromName },
      to: [{ email: params.to }],
      replyTo: params.replyTo ? { email: params.replyTo } : undefined,
      subject: params.subject,
      htmlContent: params.html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Brevo API error (${res.status}): ${errText}`);
  }
}

function buildSalesEmailHtml(payload: {
  name: string;
  email: string;
  phone: string;
  date: string;
  message: string;
  unit?: string;
  floor?: string;
}) {
  return `
    <div style="font-family: Arial, sans-serif; background:#141619; color:#E5DEC9; padding:32px;">
      <div style="max-width:600px; margin:0 auto; border:1px solid #C5A059; border-radius:12px; padding:28px; background:#1a1d22;">
        <p style="margin:0; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#C5A059;">
          Vanguard Estates · Private Sales Desk
        </p>
        <h1 style="margin:8px 0 20px; font-size:22px; color:#E5DEC9;">
          New Private Viewing Request
        </h1>
        <table style="width:100%; border-collapse:collapse; font-size:14px;">
          <tr><td style="padding:8px 0; color:#C5A059; width:140px;">Visitor Name</td><td style="padding:8px 0;">${escapeHtml(payload.name)}</td></tr>
          <tr><td style="padding:8px 0; color:#C5A059;">Email</td><td style="padding:8px 0;">${escapeHtml(payload.email)}</td></tr>
          <tr><td style="padding:8px 0; color:#C5A059;">Phone</td><td style="padding:8px 0;">${escapeHtml(payload.phone)}</td></tr>
          <tr><td style="padding:8px 0; color:#C5A059;">Preferred Date</td><td style="padding:8px 0;">${escapeHtml(payload.date)}</td></tr>
          ${
            payload.floor
              ? `<tr><td style="padding:8px 0; color:#C5A059;">Floor / Tower</td><td style="padding:8px 0;">${escapeHtml(payload.floor)}</td></tr>`
              : ""
          }
          ${
            payload.unit
              ? `<tr><td style="padding:8px 0; color:#C5A059;">Residence</td><td style="padding:8px 0;">${escapeHtml(payload.unit)}</td></tr>`
              : ""
          }
        </table>
        <div style="margin-top:20px; padding:16px; border-radius:8px; background:#141619; border:1px solid rgba(229,222,201,0.15);">
          <p style="margin:0 0 6px; font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#C5A059;">Message</p>
          <p style="margin:0; line-height:1.6;">${escapeHtml(payload.message || "No additional notes provided.")}</p>
        </div>
      </div>
    </div>
  `;
}

function buildVisitorConfirmationHtml(payload: {
  name: string;
  date: string;
  unit?: string;
  floor?: string;
}) {
  const residenceLine = payload.unit
    ? `<p style="margin:12px 0 0; font-size:14px;"><strong>Selected Residence:</strong> ${escapeHtml(payload.unit)}${payload.floor ? ` (${escapeHtml(payload.floor)})` : ""}</p>`
    : "";

  return `
    <div style="font-family: Georgia, serif; background:#141619; color:#E5DEC9; padding:36px;">
      <div style="max-width:600px; margin:0 auto; border:1px solid #C5A059; border-radius:14px; padding:32px; background:#181b20;">
        <p style="margin:0; font-family:Arial, sans-serif; font-size:11px; letter-spacing:3px; text-transform:uppercase; color:#C5A059;">
          Vanguard Estates
        </p>
        <h1 style="margin:8px 0 4px; font-size:26px; letter-spacing:2px; color:#E5DEC9;">
          AURELIA RESIDENCES
        </h1>
        <p style="margin:0 0 24px; font-style:italic; font-size:13px; color:#C5A059;">
          Sculpted light above the skyline.
        </p>

        <p style="font-family:Arial, sans-serif; font-size:15px; line-height:1.7; margin:0 0 16px;">
          Dear ${escapeHtml(payload.name)},
        </p>
        <p style="font-family:Arial, sans-serif; font-size:14px; line-height:1.7; margin:0 0 16px;">
          Thank you for requesting a private viewing at <strong>Aurelia Residences</strong>. A dedicated Vanguard Estates advisor will confirm your appointment shortly.
        </p>

        <div style="font-family:Arial, sans-serif; margin:20px 0; padding:18px; border-radius:10px; background:#141619; border:1px solid rgba(197,160,89,0.4);">
          <p style="margin:0; font-size:14px;"><strong>Preferred Date:</strong> ${escapeHtml(payload.date)}</p>
          ${residenceLine}
        </div>

        <p style="font-family:Arial, sans-serif; font-size:12px; color:rgba(229,222,201,0.65); margin:24px 0 0;">
          Private Gallery · Aurelia Residences by Vanguard Estates
        </p>
      </div>
    </div>
  `;
}

const BookingSchema = t.Object({
  name: t.String({ minLength: 1 }),
  email: t.String({ format: "email" }),
  phone: t.String({ minLength: 3 }),
  date: t.String({ minLength: 1 }),
  message: t.Optional(t.String()),
  unit: t.Optional(t.String()),
  floor: t.Optional(t.String()),
});

export const app = new Elysia()
  .use(cors())
  .get("/health", () => ({ status: "ok", service: "aurelia-booking-api" }))
  .post(
    "/api/book-viewing",
    async ({ body, set }) => {
      try {
        const payload = {
          name: body.name.trim(),
          email: body.email.trim(),
          phone: body.phone.trim(),
          date: body.date.trim(),
          message: body.message?.trim() ?? "",
          unit: body.unit?.trim(),
          floor: body.floor?.trim(),
        };

        const salesSubject = `Private Viewing Inquiry — ${payload.name}${payload.unit ? ` (${payload.unit})` : ""}`;
        const salesHtml = buildSalesEmailHtml(payload);
        const visitorSubject = "Aurelia Residences — Private Viewing Confirmation";
        const visitorHtml = buildVisitorConfirmationHtml(payload);

        if (process.env.BREVO_API_KEY) {
          const senderEmail =
            process.env.BREVO_SENDER_EMAIL ??
            process.env.SMTP_USER ??
            process.env.SALES_EMAIL!;
          const salesEmail = process.env.SALES_EMAIL ?? senderEmail;

          await Promise.all([
            sendViaBrevoApi({
              fromEmail: senderEmail,
              fromName: "Aurelia Residences",
              to: salesEmail,
              replyTo: payload.email,
              subject: salesSubject,
              html: salesHtml,
            }),
            sendViaBrevoApi({
              fromEmail: senderEmail,
              fromName: "Aurelia Residences",
              to: payload.email,
              subject: visitorSubject,
              html: visitorHtml,
            }),
          ]);
        } else if (process.env.RESEND_API_KEY) {
          const fromAddress =
            process.env.SMTP_FROM ?? "Aurelia Residences <onboarding@resend.dev>";
          const salesEmail =
            process.env.SALES_EMAIL ?? process.env.SMTP_USER ?? "onboarding@resend.dev";

          await Promise.all([
            sendViaResendApi({
              from: fromAddress,
              to: salesEmail,
              replyTo: payload.email,
              subject: salesSubject,
              html: salesHtml,
            }),
            sendViaResendApi({
              from: fromAddress,
              to: payload.email,
              subject: visitorSubject,
              html: visitorHtml,
            }),
          ]);
        } else {
          const transporter = createTransporter();
          const fromAddress =
            process.env.SMTP_FROM ??
            `Aurelia Residences <${process.env.SMTP_USER}>`;
          const salesEmail = process.env.SALES_EMAIL ?? process.env.SMTP_USER!;

          await Promise.all([
            transporter.sendMail({
              from: fromAddress,
              to: salesEmail,
              replyTo: payload.email,
              subject: salesSubject,
              html: salesHtml,
            }),
            transporter.sendMail({
              from: fromAddress,
              to: payload.email,
              subject: visitorSubject,
              html: visitorHtml,
            }),
          ]);
        }

        return {
          success: true,
          message: "Your private viewing request has been received.",
        };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to send booking confirmation emails.";
        set.status = 500;
        return {
          success: false,
          error: message,
        };
      }
    },
    {
      body: BookingSchema,
    }
  )
  .listen(PORT);

console.log(
  `Aurelia Residences booking API listening at http://localhost:${app.server?.port ?? PORT}`
);
