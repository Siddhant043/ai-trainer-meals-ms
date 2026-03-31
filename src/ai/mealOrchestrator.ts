import z from "zod";
import { END, START, StateGraph } from "@langchain/langgraph";
import { macroAgentTool } from "./tools";

const graphStateSchema = z.object({
  mealTopic: z.string(),
  currentState: z.string(),
  location: z.string(),
  macros: z.any(),
});

const mealOrchestrator = async (mealTopic: string) => {
  const workflow = new StateGraph(graphStateSchema)

    .addNode("macroAgent", async (state) => {
      const result = await macroAgentTool.invoke({
        mealTopic: state.mealTopic,
        location: state.location,
      });
      return { ...state, macros: result };
    })
    .addEdge(START, "macroAgent")
    .addEdge("macroAgent", END);

  const app = workflow.compile();

  const response = await app.invoke({
    mealTopic: mealTopic,
    location: "Uttar Pradesh",
    currentState: "start",
    macros: "",
  });

  return response;
};

export default mealOrchestrator;
