import type { Request, Response } from "express";
import { RoomItem } from "../../models/roomItem";

const getRoomIdFromHeader = (req: Request): string => {
  return (req.headers["x-uid"] || "") as string;
};

export const getRoomHistory = async (req: Request, res: Response) => {
  const roomId = getRoomIdFromHeader(req);

  if (!roomId) {
    res.status(400).json({ message: "roomId header is required" });
    return;
  }

  const page = Number(req.query.page || 1);
  const pageSize = Number(req.query.pageSize || 20);

  const limit = pageSize > 0 && pageSize <= 100 ? pageSize : 20;
  const skip = (page - 1) * limit;

  try {
    const [items, total] = await Promise.all([
      RoomItem.find({ roomId } as any)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      RoomItem.countDocuments({ roomId } as any),
    ]);

    res.json({
      items,
      page,
      pageSize: limit,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load room history", error });
  }
};


