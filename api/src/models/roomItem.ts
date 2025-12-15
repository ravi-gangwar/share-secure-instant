import mongoose from "mongoose";

const roomItemSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["doc", "chat"],
      required: true,
    },
    text: {
      type: String,
    },
    doc: {
      url: String,
      publicId: String,
      format: String,
      originalName: String,
      bytes: Number,
    },
  },
  {
    timestamps: true,
  }
);

export const RoomItem =
  mongoose.models.RoomItem || mongoose.model("RoomItem", roomItemSchema);


