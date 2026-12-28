import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import router from "./routes/utils.js";
import { v2 as cloudinary } from "cloudinary";
import { startSendMailConsumer, stopSendMailConsumer } from "./consumer.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const { CLOUD_NAME, API_KEY, API_SECRET } = process.env;

if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
  throw new Error(
    "Missing Cloudinary environment variables: CLOUD_NAME, API_KEY, API_SECRET",
  );
}

cloudinary.config({
  cloud_name: CLOUD_NAME,
  api_key: API_KEY,
  api_secret: API_SECRET,
});

app.use("/api/utils", router);

async function start() {
  await startSendMailConsumer();
}
async function shutdown() {
  console.log("Shutting down mail service...");

  try {
    await stopSendMailConsumer();
    process.exitCode = 0;
  } catch (error) {
    console.error("Shutdown failed:", error);
    process.exitCode = 1;
  }
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

start().catch(async (error) => {
  console.error("Mail service startup failed:", error);
  await shutdown();
});

app.listen(PORT, () => {
  console.log(`server listening on ${PORT}`);
});
