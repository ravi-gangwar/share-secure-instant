import type { Request, Response } from "express";
import cloudinary from "../../config/cloudinary";
import { redisClient } from "../../config/redis";
import { roomEventsQueue } from "../../config/queue";
import { DOCS_UPLOADED_EVENT } from "../../constants/events";

type MulterFile = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

type RequestWithFiles = Request & {
  files?: MulterFile[];
};

export const uploadDocument = async (req: RequestWithFiles, res: Response) => {
  const roomIdHeader = req.headers["x-uid"];
  const roomId = String(roomIdHeader);

  if (!roomId) {
    res.status(400).json({ message: "roomId header is required" });
    return;
  }

  const files = req.files || [];

  if (!files.length) {
    res.status(400).json({ message: "At least one file is required" });
    return;
  }

  if (files.length > 5) {
    res.status(400).json({ message: "You can upload up to 5 files" });
    return;
  }

  const uploads = files.map((file) => {
    const isPdf = file.mimetype === "application/pdf";
    const resourceType = isPdf ? "raw" : "image";

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: resourceType,
          folder: "uploads",
        },
        (error: any, result: any) => {
          if (error || !result) {
            reject({
              file: file.originalname,
              message: error?.message || "Upload failed",
            });
            return;
          }

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            bytes: result.bytes,
            format: result.format,
            resourceType: result.resource_type,
            originalName: file.originalname,
          });
        }
      );

      uploadStream.end(file.buffer);
    });
  });

  try {
    const results = await Promise.all(uploads);

    const payload = {
      roomId,
      type: DOCS_UPLOADED_EVENT,
      files: results,
    };

    void redisClient.publish(
      `room:${roomId}`,
      JSON.stringify({
        event: DOCS_UPLOADED_EVENT,
        ...payload,
      })
    );

    await roomEventsQueue.add(DOCS_UPLOADED_EVENT, payload, {
      removeOnComplete: true,
      attempts: 3,
    });

    res.status(201).json({ files: results });
  } catch (error) {
    res.status(500).json({
      message: "One or more uploads failed",
      error,
    });
  }
};


