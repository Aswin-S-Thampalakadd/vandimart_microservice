const amqp = require("amqplib");

const QUEUE_NAME = "car.created";

let connection;
let channel;

const connectRabbitMQ = async () => {
  if (channel) return channel;

  connection = await amqp.connect(process.env.RABBITMQ_URL);

  channel = await connection.createChannel();

  await channel.assertQueue(QUEUE_NAME, { durable: true });

  console.log("Car service connected to RabbitMQ");

  connection.on("error", (error) => {
    console.log("RabbitMQ connection error: ", error);
  });

  return channel;
};

const publishCarCreated = async (car) => {
  const rabbitChannel = await connectRabbitMQ();

  const message = Buffer.from(
    JSON.stringify({
      event: "car.created",
      carId: car.id,
      dealerId: car.dealerId,
      title: car.title,
      createdAt: new Date().toISOString(),
    }),
  );

  const accepted = rabbitChannel.sendToQueue(QUEUE_NAME, message, {
    persistent: true,
    contentType: "application/json",
  });

  if (!accepted) {
    console.error("Failed to publish message to RabbitMQ");
  }

  console.log("Car crated event published to RabbitMQ: ", message.toString());
};

module.exports = { connectRabbitMQ, publishCarCreated };
