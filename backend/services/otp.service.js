import crypto from "node:crypto";
import redis from "../config/redis.js";
import { sendOtpEmail } from "./mail.service.js";

const OTP_EXPIRE_SECONDS = 300; // 5 minutes
const COOLDOWN_SECONDS = 60;    // 1 minute wait before resending
const MAX_ATTEMPTS = 5;         // Max wrong tries per code

function hashOtp(email, otp) {
  const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${otp}`)
    .digest("hex");
}

const unavailable = {
  success: false, status: 503,
  message: "Sign-in is not configured yet. Please contact the site owner.",
};

export async function sendOTP(rawEmail) {
  if (!redis) return unavailable;
  const email = rawEmail.trim().toLowerCase();
  const otpKey = `rehman:auth:otp:${email}`;
  const cooldownKey = `rehman:auth:cooldown:${email}`;

  // Only one request can reserve delivery in each resend window.
  const reserved = await redis.set(cooldownKey, "1", { nx: true, ex: COOLDOWN_SECONDS });
  if (!reserved) {
    const waitSeconds = Math.max(1, await redis.ttl(cooldownKey));
    return {
      success: false,
      status: 429,
      message: `Please wait ${waitSeconds} seconds before requesting another code.`,
    };
  }

  // Preserve leading zeroes and store only the hash.
  const otp = crypto.randomInt(0, 10000).toString().padStart(4, "0");
  const hash = hashOtp(email, otp);

  await redis.set(otpKey, { hash, attempts: MAX_ATTEMPTS }, { ex: OTP_EXPIRE_SECONDS });

  // Clear the code and cooldown if delivery fails.
  try {
    await sendOtpEmail(email, otp);
  } catch (error) {
    await redis.del(otpKey);
    await redis.del(cooldownKey);
    console.error("OTP email delivery failed.", error.code || error.name);
    return {
      success: false,
      status: 500,
      message: "Failed to send verification email. Please try again.",
    };
  }

  return {
    success: true,
    status: 200,
    message: `Verification code sent to ${email}`,
  };
}

export async function verifyOTP(rawEmail, rawOtp) {
  if (!redis) return unavailable;
  const email = rawEmail.trim().toLowerCase();
  const otp = String(rawOtp).replace(/\s+/g, "");
  const otpKey = `rehman:auth:otp:${email}`;
  const cooldownKey = `rehman:auth:cooldown:${email}`;

  const data = await redis.get(otpKey);
  if (!data || !data.hash) {
    return {
      success: false,
      status: 400,
      message: "Code expired or not found. Please request a new code.",
    };
  }

  const incomingHash = hashOtp(email, otp);
  const isMatch = crypto.timingSafeEqual(
    Buffer.from(data.hash, "hex"),
    Buffer.from(incomingHash, "hex")
  );

  // Commit against the same challenge only. Concurrent requests cannot reuse
  // a valid code, reset the expiry, or undo another failed attempt.
  const remaining = await redis.eval(consumeCode, [otpKey, cooldownKey], [data.hash, isMatch ? "yes" : "no"]);
  if (remaining === -2) {
    return { success: true, status: 200, message: "Code verified successfully!" };
  }
  if (remaining === -1) {
    return { success: false, status: 400, message: "Code expired or not found. Please request a new code." };
  }
  return {
    success: false,
    status: 401,
    message: remaining === 0
      ? "Too many wrong attempts. Please request a new code."
      : `Incorrect code. ${remaining} ${remaining === 1 ? "attempt" : "attempts"} left.`,
  };
}

const consumeCode = `
  local raw = redis.call("GET", KEYS[1])
  if not raw then return -1 end
  local code = cjson.decode(raw)
  if code.hash ~= ARGV[1] then return -1 end
  if ARGV[2] == "yes" then
    redis.call("DEL", KEYS[1], KEYS[2])
    return -2
  end
  code.attempts = code.attempts - 1
  if code.attempts <= 0 then
    redis.call("DEL", KEYS[1])
    return 0
  end
  redis.call("SET", KEYS[1], cjson.encode(code), "KEEPTTL")
  return code.attempts
`;
