import mealOrchestrator from "../ai/mealOrchestrator";
import { config } from "../config/env";
import { connectRabbitMQ, publishToQueue } from "../config/rabbitmq";
import { getChannel } from "../config/rabbitmq";
import { updateMeal } from "../utils/updateMeal";

const startMealConsumer = async () => {
  try {
    await connectRabbitMQ();
    const channel = getChannel();
    if (!channel) {
      throw new Error("RabbitMQ channel is not initialized");
    }
    const queue = process.env.MEAL_QUEUE || "";
    await channel.assertQueue(queue, { durable: true });
    console.log("Waiting for messages in queue:", queue);
    const consumeMeal = async (msg: any) => {
      if (msg !== null) {
        const { mealTopic, mealId } = JSON.parse(msg.content.toString());
        const response = await mealOrchestrator(mealTopic);
        if (channel) {
          const updatedMeal = await updateMeal({
            _id: mealId,
            macros: response.macros,
          });
          if (updatedMeal) {
            console.log("Meal updated successfully");
            publishToQueue(
              config.NUTRITION_QUEUE,
              JSON.stringify({
                task: "add-meal-to-daily-nutrition",
                meal: updatedMeal,
              })
            );
          } else {
            console.log("Meal not found");
          }
          channel.ack(msg);
        }
      }
    };
    channel.consume(queue, consumeMeal);
  } catch (error) {
    console.error("Error starting meal consumer:", error);
  }
};

export default startMealConsumer;
