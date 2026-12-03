require("dotenv").config();

const amqp = require("amqplib");

const QUEUE_NAME = "car.created";

const startConsumer = async () => {
  try {
    const connection = await amqp.connect(process.env.RABBITMQ_URL);

    const channel = await connection.createChannel();

    await channel.assertQueue(QUEUE_NAME, { durable: true });

    channel.prefetch(1);

    console.log("Notification service is waiting for messages...");

    await channel.consume(
      QUEUE_NAME,
      async (message) => {
        if (!message) {
          return;
        }

        try {
          const car = JSON.parse(message.content.toString());

          console.log("New car listing received: ", car);

          console.log("Notification: New car listing created - ", car.carId);

          channel.ack(message);
        } catch (error) {
          console.error("Error processing message: ", error);
          channel.nack(message, false, false);
        }
      },
      {
        noAck: false,
      },
    );
  } catch (error) {
    console.error("Error in notification service: ", error);
    process.exit(1);
  }
};

startConsumer();