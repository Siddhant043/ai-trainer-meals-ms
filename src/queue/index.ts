import startMealConsumer from "./mealComsumer";

const initializeQueues = async () => {
  await startMealConsumer();
};

export default initializeQueues;
