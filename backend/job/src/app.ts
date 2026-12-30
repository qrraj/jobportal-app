import express, { urlencoded } from "express";
import jobRoutes from "./routes/job.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use("/api/jobs", jobRoutes);

export default app;
