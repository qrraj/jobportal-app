import { Kafka } from "kafkajs";

const brokers = (process.env.KAFKA_BROKERS || "localhost:9094")
  .split(",")
  .map((broker) => broker.trim())
  .filter(Boolean);

if (brokers.length === 0) {
  throw new Error("No Kafka brokers configured");
}

export const kafka = new Kafka({
  clientId: "mail-service",
  brokers,
});

export const consumer = kafka.consumer({
  groupId: "mail-service-group",
});
