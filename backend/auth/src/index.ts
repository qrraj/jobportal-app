import app from "./app.js";
import dotenv from "dotenv";
import { sql } from "./config/db.js";
import { connectKafka, disconnectKafka } from "./producer.js";
import { createClient } from "redis";
dotenv.config();

const PORT = Number(process.env.PORT ?? 5000);

if (!process.env.REDIS_URL) {
  throw new Error("REDIS URL IS REQUIRED");
}
export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

async function initDb() {
  try {
    await sql`
    DO $$ 
    BEGIN 
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('jobseeker','recruiter');
      END IF;
    END$$;
    `;
    await sql` 
      CREATE TABLE IF NOT EXISTS users (
        user_id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL, 
        phone_number CHAR(10) NOT NULL,
        role user_role NOT NULL, 
        bio TEXT, 
        resume VARCHAR(255),
        resume_public_id VARCHAR(255),
        profile_pic VARCHAR(255),
        profile_pic_public_id VARCHAR(255),
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        subscription TIMESTAMPTZ 
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS skills(
        skill_id SERIAL PRIMARY KEY, 
        name VARCHAR(100) NOT NULL UNIQUE 
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS user_skills(
        user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        skill_id INTEGER NOT NULL REFERENCES skills(skill_id) ON DELETE CASCADE,
        PRIMARY KEY ( user_id, skill_id)
      );
    `;
    console.log("database has been initialized");
  } catch (err) {
    console.log("error has been occured", err);
    process.exit(1);
  }
}

let server: ReturnType<typeof app.listen>;

async function startServer() {
  try {
    await initDb();

    await connectKafka();

    await redisClient.connect().then(() => {
      console.log("connected to redis");
    });

    server = app.listen(PORT, () => {
      console.log(`Auth service running on ${PORT}`);
    });
  } catch (error) {
    console.error("Application startup failed", error);
    process.exit(1);
  }
}

async function shutdown() {
  console.log("Shutting down...");

  try {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await disconnectKafka();

    process.exit(0);
  } catch (error) {
    console.error("Shutdown failed", error);
    process.exit(1);
  }
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);

startServer();
