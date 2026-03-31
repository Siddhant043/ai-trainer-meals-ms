import "dotenv/config";

export const development = {
  PORT: process.env.PORT || 5003,
  MONGO_URI: process.env.MONGO_URI || "mongodb://localhost:27017",
  MONGO_USER: process.env.MONGO_USER || "root",
  MONGO_PASSWORD: process.env.MONGO_PASSWORD || "password",
  MONGO_DB: process.env.MONGO_DB || "ai_trainer_app",
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
  RABBITMQ_HOST: process.env.RABBITMQ_HOST || "localhost",
  RABBITMQ_PORT: process.env.RABBITMQ_PORT || "5672",
  RABBITMQ_DEFAULT_USER: process.env.RABBITMQ_DEFAULT_USER || "user",
  RABBITMQ_DEFAULT_PASS: process.env.RABBITMQ_DEFAULT_PASS || "password",
  JWT_SECRET: process.env.JWT_SECRET || "",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "",
  USER_MICROSERVICE_URL:
    process.env.USER_MICROSERVICE_URL || "http://localhost:5001/api/v1/users",
  MEAL_QUEUE: process.env.MEAL_QUEUE || "",
  NUTRITION_QUEUE: process.env.NUTRITION_QUEUE || "nutrition_queue",
  LANGSMITH_TRACING: process.env.LANGSMITH_TRACING || "",
  LANGSMITH_ENDPOINT: process.env.LANGSMITH_ENDPOINT || "",
  LANGSMITH_API_KEY: process.env.LANGSMITH_API_KEY || "",
  LANGSMITH_PROJECT: process.env.LANGSMITH_PROJECT || "",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  GOOGLE_API_KEY: process.env.GOOGLE_API_KEY || "",
  TAVILY_SEARCH_API_KEY: process.env.TAVILY_SEARCH_API_KEY || "",
  OPEN_ROUTER_BASE_URL:
    process.env.OPEN_ROUTER_BASE_URL || "https://openrouter.ai/api/v1",
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || "",
  SERP_API_KEY: process.env.SERP_API_KEY || "",
};
