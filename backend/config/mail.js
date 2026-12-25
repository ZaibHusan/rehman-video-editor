import dotenv from "dotenv";
import nodemailer from "nodemailer";

if (process.env.VERCEL !== "1") {
  dotenv.config({ path: new URL("../.env", import.meta.url) });
}

const mailUser = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
const mailPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");

// Uses custom SMTP if SMTP_HOST is set, otherwise uses Gmail
const transporter = !mailUser || !mailPass ? null : process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: mailUser, pass: mailPass },
    })
  : nodemailer.createTransport({
      service: "gmail",
      auth: { user: mailUser, pass: mailPass },
    });

export const FROM_EMAIL = `"${process.env.MAIL_FROM_NAME || "Rehman"}" <${mailUser}>`;

export default transporter;
