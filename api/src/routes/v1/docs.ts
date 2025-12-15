import { Router } from "express";
import { uploadMultipleFiles } from "../../middleware/upload";
import { uploadDocument } from "../../controllers/v1/uploadController";
import { getRoomHistory } from "../../controllers/v1/roomController";

const v1Router = Router();

v1Router.post("/upload", uploadMultipleFiles, uploadDocument);
v1Router.get("/room/history", getRoomHistory);

export default v1Router;