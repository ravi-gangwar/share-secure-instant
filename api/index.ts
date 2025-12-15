import http from "http";
import express from "express";
import v1Router from "./src/routes/v1/docs";
import "./src/config/database";
import { setupSocket } from "./src/socket";

const app = express();
const server = http.createServer(app);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("HEELOW");
});

app.use("/api/v1", v1Router);

setupSocket(server);

const port = process.env.PORT || 5000;

server.listen(port, () => {
  console.log("Server is UP on PORT " + port);
});
