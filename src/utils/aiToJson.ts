import { MessageContent } from "@langchain/core/messages";

const aiToJson = (aiResponse: MessageContent) => {
  const jsonString = aiResponse
    .toString()
    .replace(/```json\s*/g, "")
    .replace(/```\s*$/g, "")
    .trim();
  return JSON.parse(jsonString);
};

export default aiToJson;
