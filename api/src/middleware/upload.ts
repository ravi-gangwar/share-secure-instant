import multer from "multer";

const storage = multer.memoryStorage();

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req: any, file: any, cb: any) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      cb(new Error("Unsupported file type"));
      return;
    }

    cb(null, true);
  },
});

export const uploadMultipleFiles = (req: any, res: any, next: any) => {
  const handler = upload.array("files", 5);

  handler(req, res, (err: any) => {
    if (err && err.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ message: "Each file must be 5MB or less" });
      return;
    }

    if (err && err.code === "LIMIT_UNEXPECTED_FILE") {
      res
        .status(400)
        .json({ message: "Too many files. You can upload up to 5" });
      return;
    }

    if (err) {
      res.status(400).json({ message: err.message || "Upload failed" });
      return;
    }

    next();
  });
};


