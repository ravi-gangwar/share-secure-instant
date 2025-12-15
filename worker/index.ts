import { Worker } from "bullmq";
import { redisClient } from "../api/src/config/redis";
import "../api/src/config/database";
import {
  handleChatMessage,
  handleDocsUploaded,
  roomJobNames,
  type ChatMessagePayload,
  type DocsUploadedPayload,
} from "./src/jobs/handlers";

const queueName = "room-events";

const worker = new Worker(
  queueName,
  async (job) => {
    if (job.name === roomJobNames.docsUploaded) {
      await handleDocsUploaded(job.data as DocsUploadedPayload);
      return;
    }

    if (job.name === roomJobNames.chatMessage) {
      await handleChatMessage(job.data as ChatMessagePayload);
      return;
    }

  },
  {
    connection: redisClient as any,
  }
);

worker.on("ready", () => {
  console.log(`Worker listening on queue ${queueName}`);
});

worker.on("failed", (job, err) => {
  console.error("Worker job failed", job?.name, err);
});
