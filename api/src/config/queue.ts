import { Queue } from "bullmq";
import { redisClient } from "./redis";

export const roomEventsQueue = new Queue("room-events", {
  connection: redisClient,
});


