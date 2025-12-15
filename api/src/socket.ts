import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { redisClient } from "./config/redis";
import { roomEventsQueue } from "./config/queue";
import {
  CHAT_MESSAGE_EVENT,
  CHAT_MESSAGE_JOB,
  CHAT_SEND_EVENT,
  DOCS_PLACEHOLDER_EVENT,
  DOCS_PLACEHOLDER_JOB,
  DOCS_SENT_EVENT,
} from "./constants/events";

export const setupSocket = (server: HttpServer) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket: any) => {
    const roomId =
      (socket.handshake.auth.roomId as string) ||
      (socket.handshake.query.roomId as string) ||
      "";

    if (!roomId) {
      socket.disconnect(true);
      return;
    }

    const redisKey = `room:${roomId}:sockets`;

    void redisClient.sadd(redisKey, socket.id);
    socket.join(roomId);

    socket.on(CHAT_SEND_EVENT, async (payload: { text?: string }) => {
      const text = payload?.text?.trim();
      if (!text) return;

      await roomEventsQueue.add(
        CHAT_MESSAGE_JOB,
        {
          roomId,
          type: CHAT_MESSAGE_JOB,
          text,
        },
        {
          removeOnComplete: true,
          attempts: 3,
        }
      );

      io.to(roomId).emit(CHAT_MESSAGE_EVENT, {
        roomId,
        text,
      });
    });

    socket.on(
      DOCS_SENT_EVENT,
      async (payload: { tempId: string; count: number }) => {
        if (!payload?.tempId || !payload.count) return;

        await roomEventsQueue.add(
          DOCS_PLACEHOLDER_JOB,
          {
            roomId,
            type: DOCS_PLACEHOLDER_JOB,
            tempId: payload.tempId,
            count: payload.count,
          },
          {
            removeOnComplete: true,
            attempts: 3,
          }
        );

        io.to(roomId).emit(DOCS_PLACEHOLDER_EVENT, {
          roomId,
          tempId: payload.tempId,
          count: payload.count,
        });
      }
    );

    socket.on("disconnect", () => {
      void redisClient.srem(redisKey, socket.id);
    });
  });

  return io;
};

