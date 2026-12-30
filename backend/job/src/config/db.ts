import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.DB_URL as string;
export const sql = neon(url as string);
