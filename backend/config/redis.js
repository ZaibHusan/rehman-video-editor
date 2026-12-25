import dotenv from "dotenv";
import { Redis } from "@upstash/redis";

if (process.env.VERCEL !== "1") {
  dotenv.config({ path: new URL("../.env", import.meta.url) });
}

const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
  : null;

export default redis;
