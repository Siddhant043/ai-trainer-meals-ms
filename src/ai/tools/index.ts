import { tool } from "@langchain/core/tools";
import z from "zod";
import macroAgent from "../agents/macroAgent";

export const macroAgentTool = tool(macroAgent, {
  name: "macroAgent",
  description:
    "Analyze the meal topic and location and calculate the total calories and macronutrients of the meal",
  schema: z.object({
    mealTopic: z.string(),
    location: z.string(),
  }),
});
