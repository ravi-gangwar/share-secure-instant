import { RoomItem } from "../../../api/src/models/roomItem";
import {
  CHAT_MESSAGE_JOB,
  DOCS_UPLOADED_EVENT,
} from "../../../api/src/constants/events";

export type DocsUploadedPayload = {
  roomId: string;
  type: string;
  files: {
    url: string;
    publicId: string;
    bytes: number;
    format: string;
    originalName: string;
  }[];
};

export type ChatMessagePayload = {
  roomId: string;
  type: string;
  text: string;
};

export const roomJobNames = {
  docsUploaded: DOCS_UPLOADED_EVENT,
  chatMessage: CHAT_MESSAGE_JOB,
} as const;

export const handleDocsUploaded = async (payload: DocsUploadedPayload) => {
  if (!payload.roomId || !Array.isArray(payload.files) || !payload.files.length) {
    return;
  }

  await RoomItem.insertMany(
    payload.files.map((file) => ({
      roomId: payload.roomId,
      type: "doc",
      doc: {
        url: file.url,
        publicId: file.publicId,
        bytes: file.bytes,
        format: file.format,
        originalName: file.originalName,
      },
    })) as any
  );
};

export const handleChatMessage = async (payload: ChatMessagePayload) => {
  const text = payload.text?.trim();

  if (!payload.roomId || !text) {
    return;
  }

  await RoomItem.create({
    roomId: payload.roomId,
    type: "chat",
    text,
  });
};


