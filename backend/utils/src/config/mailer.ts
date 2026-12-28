import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
};
export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: requiredEnv("USERNAME"),
    pass: requiredEnv("PASSWORD"),
  },
});
