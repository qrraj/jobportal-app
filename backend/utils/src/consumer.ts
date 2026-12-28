import dotenv from "dotenv";
import { transporter } from "./config/mailer.js";
import { consumer } from "./config/kafka.js";

dotenv.config();

interface SendMailPayload {
  eventId?: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

const topicName = "send-mail";
const parseMailPayload = (value: Buffer): SendMailPayload => {
  const parsed: unknown = JSON.parse(value.toString());
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Invalid mail payload");
  }
  const payload = parsed as Record<string, unknown>;
  const validRecipient =
    typeof payload.to === "string"
      ? payload.to.trim().length > 0
      : Array.isArray(payload.to) &&
        payload.to.length > 0 &&
        payload.to.every(
          (recipient) =>
            typeof recipient === "string" && recipient.trim().length > 0,
        );

  if (!validRecipient) {
    throw new Error("Invalid email recipient");
  }

  if (typeof payload.subject !== "string" || !payload.subject.trim()) {
    throw new Error("Invalid email subject");
  }

  if (typeof payload.html !== "string" || !payload.html.trim()) {
    throw new Error("Invalid email HTML");
  }

  return {
    eventId: typeof payload.eventId === "string" ? payload.eventId : undefined,

    to: payload.to as string | string[],
    subject: payload.subject,
    html: payload.html,

    text: typeof payload.text === "string" ? payload.text : undefined,
  } as SendMailPayload;
};

export const startSendMailConsumer = async () => {
  try {
    await transporter.verify();

    console.log("SMTP connection verified");
    await consumer.connect();

    await consumer.subscribe({ topic: topicName, fromBeginning: false });

    console.log("Mail service consumer started ,listening for sending mail");

    await consumer.run({
      autoCommit: false,
      eachMessage: async ({ topic, partition, message }) => {
        try {
          if (!message.value) {
            throw new Error("Received empty kafka message");
          }
          const mail = parseMailPayload(message.value);
          const info = await transporter.sendMail({
            from: {
              name: "TALENT_ACQUIRE <no-reply>",
              address: process.env.USERNAME,
            },
            to: mail.to,
            subject: mail.subject,
            html: mail.html,
            text: mail.text,
          });
          console.log("Email accepted by SMTP", {
            eventId: mail.eventId,
            messageId: info.messageId,
            topic,
            partition,
            offset: message.offset,
          });
          const nextOffset = (BigInt(message.offset) + 1n).toString();
          await consumer.commitOffsets([
            { topic, partition, offset: nextOffset },
          ]);
        } catch (err) {
          console.error("Mail processing failed", {
            topic,
            partition,
            offset: message.offset,
            err,
          });

          throw err;
        }
      },
    });
  } catch (err) {
    console.log("Failer to listen using kafka", err);
    throw err;
  }
};

export const stopSendMailConsumer = async () => {
  try {
    await consumer.stop();
    await consumer.disconnect();

    transporter.close();
    console.log("Mail consumer stopped successfully");
  } catch (error) {
    console.error("Error stopping mail consumer:", error);
    throw error;
  }
};
