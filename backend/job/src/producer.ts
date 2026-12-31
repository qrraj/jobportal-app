import type { Producer, Admin } from "kafkajs";
import { kafka } from "./config/kafka.js";

let producer: Producer | null = null;
let connectionPromise: Promise<void> | null = null;
const MAIL_TOPIC = "send-mail";

const ensureTopics = async (): Promise<void> => {
  const admin: Admin = kafka.admin();
  let adminConnected = false;
  try {
    await admin.connect();
    adminConnected = true;
    const created = await admin.createTopics({
      topics: [
        {
          topic: MAIL_TOPIC,
          numPartitions: 3,
          replicationFactor: 1,
        },
      ],
      waitForLeaders: true,
    });
    if (created) {
      console.log(`Topic ${MAIL_TOPIC} created successfully`);
    } else {
      console.log(`Topic ${MAIL_TOPIC} already exists`);
    }
  } finally {
    if (adminConnected) {
      await admin.disconnect();
    }
  }
};

export const connectKafka = async (): Promise<void> => {
  if (producer) {
    return;
  }
  if (connectionPromise) {
    return connectionPromise;
  }
  connectionPromise = (async () => {
    await ensureTopics();

    const newProducer = kafka.producer({ allowAutoTopicCreation: false });
    try {
      await newProducer.connect();
      producer = newProducer;
      console.log("Kafka producer connected successfully");
    } catch (err) {
      await newProducer.disconnect().catch(() => undefined);
    }
  })();
  try {
    await connectionPromise;
  } finally {
    connectionPromise = null;
  }
};

interface PublishOptions {
  key?: string;
}

export const publishToTopic = async (
  topic: string,
  message: unknown,
  options: PublishOptions = {},
) => {
  if (!producer) {
    throw new Error("kafka producer is not connected");
  }
  if (!topic.trim()) {
    throw new Error("Kafka topic cannot be empty");
  }
  const value = JSON.stringify(message);
  if (value === undefined) {
    throw new Error("Message cannot be serialized to JSON");
  }
  try {
    const result = await producer.send({
      topic,
      acks: -1,
      messages: [
        {
          key: options.key || null,
          value,
        },
      ],
    });
  } catch (err) {
    console.log("Failed to publish message to kafka");
  }
};

export const disconnectKafka = async (): Promise<void> => {
  if (!producer) {
    return;
  }
  await producer.disconnect();

  producer = null;

  console.log("Kafka producer disconnected successfully");
};
