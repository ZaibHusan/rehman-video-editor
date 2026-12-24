import { fileURLToPath } from "node:url";
import transporter, { FROM_EMAIL } from "../config/mail.js";

export async function sendEmail({ to, subject, text, html }) {
  if (!transporter) throw new Error("Email delivery is not configured.");
  return transporter.sendMail({
    from: FROM_EMAIL, to, subject, text, html,
    attachments: [{
      filename: "rehman-logo.webp",
      path: fileURLToPath(new URL("../assets/rehman-logo.webp", import.meta.url)),
      cid: "rehman-logo",
    }],
  });
}

export async function sendOtpEmail(email, otp) {
  const subject = `${otp} is your Rehman login code`;
  const text = `Your Rehman admin code is ${otp}. It expires in 5 minutes. Never share this code. If you didn't request it, ignore this email.`;

  // Keep the digits together for copying and mail-client autofill.
  const html = `
    <div style="background:#09090b;padding:24px 12px;font-family:Arial,sans-serif;color:#fafafa">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:460px;margin:auto;background:#161618;border:1px solid #303034;border-radius:20px">
        <tr><td align="center" style="padding:32px 20px 22px">
          <div style="font-size:16px;font-weight:bold;color:#fff;margin-bottom:22px">
            <img src="cid:rehman-logo" width="28" height="28" alt="Rehman" style="border-radius:7px;vertical-align:middle;margin-right:6px">Rehman
          </div>
          <h1 style="font-size:23px;line-height:30px;margin:0 0 10px;color:#fff">Admin sign-in</h1>
          <p style="margin:0 0 20px;font-size:15px;line-height:22px;color:#c5c5cc">Enter this 4-digit code to sign in to Rehman.</p>
          <div style="background:#0a0a0c;border:1px solid #433033;border-radius:14px;padding:18px 0 18px 14px;color:#fff;font-size:38px;font-weight:700;letter-spacing:14px">${otp}</div>
          <p style="margin:18px 0 0;font-size:14px;line-height:22px;color:#c5c5cc">This code expires in <strong style="color:#fff">5 minutes</strong>. Never share it.</p>
          <p style="margin:6px 0 0;font-size:13px;line-height:20px;color:#aaaab3">If you didn’t request this code, ignore this email.</p>
        </td></tr>
      </table>
    </div>
  `;
  return sendEmail({ to: email, subject, text, html });
}
