import Redis from "ioredis";

const url = process.env.REDIS_URL;

if (!url) {
  throw new Error("Missing REDIS_URL env");
}

export const redisClient = new Redis(url);

redisClient.on("error", (err: any) => {
  console.error("Redis error", err);
});


