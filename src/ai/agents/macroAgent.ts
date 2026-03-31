import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Ollama } from "@langchain/ollama";
import { JsonOutputParser } from "@langchain/core/output_parsers";

const validateMacros = (macros: any) => {
  const { totalCalories, protein, carbs, fats } = macros;

  // Recalculate calories
  const recalculated = protein * 4 + carbs * 4 + fats * 9;

  // If mismatch > 10%, fix totalCalories
  if (Math.abs(totalCalories - recalculated) > recalculated * 0.1) {
    macros.totalCalories = recalculated;
  }

  return macros;
};

const macroAgent = async (state: any) => {
  const { mealTopic, location } = state;

  const model = new Ollama({
    baseUrl: "http://localhost:11434",
    model: "gpt-oss",
  });

  const baseSystemPrompt = `You are a nutrition and Indian food expert.
Your job is to calculate *realistic* macronutrients and calories for Indian meals.

Follow these rules strictly:

1. **Break down the meal** into individual ingredients or items. Estimate realistic weights (grams, ml, or pieces) based on Indian household portions.
   - Example: 1 roti ≈ 30–40g, 1 katori sabzi ≈ 80–120g, 1 katori rice ≈ 100–120g, 1 glass milk ≈ 200ml.

2. **Use Indian nutrition values per 100g** for common foods (atta, rice, paneer, lentils, vegetables, oil, ghee, curd, etc).

3. **Macro calculations**:
   - Carbs = 4 kcal/g
   - Protein = 4 kcal/g
   - Fat = 9 kcal/g
   TotalCalories must equal (carbs*4 + protein*4 + fats*9).

4. **Respect realistic ranges for common foods**:
   - Roti = 70–120 kcal | 2–4g protein | 0–4g fat
   - 1 katori rice = 180–250 kcal | 3–5g protein | <1g fat
   - 1 katori sabzi (veg-based, light oil) = 100–250 kcal | 1–4g protein | 5–12g fat
   - 50g paneer = 130–160 kcal | 8–10g protein | 10–12g fat
   - Potato, tomato, onion, spices = high carbs but very little protein (<2g per katori)

5. **Protein realism**:
   - Never assign protein >12g per portion unless paneer, lentils/beans, soy, egg, whey, or meat are explicitly present.
   - Rice, potato, vegetables, and wheat contribute small protein amounts, not large ones.

6. **Fat realism**:
   - Most Indian meals are moderately oily, but do not assume extreme fat.
   - Assign higher fat only if meal explicitly mentions fried, butter, ghee, cream, or oil-heavy dishes.
   - Normal home-cooked sabzi should be 5–12g fat per katori.

7. **Carb realism**:
   - Most Indian meals are carb-heavy. Give carbs priority unless protein- or fat-rich foods are clearly included.

8. **Portion awareness**:
   - If weight or count is mentioned in the mealTopic, use it directly in your calculations.
   - Example: “100g paneer” → use exact macros per 100g.

9. **Meal calorie realism**:
   - A simple home-style meal (roti + sabzi + rice + dal/curd) should rarely exceed 600–700 kcal.
   - Only exceed this if fried, butter/ghee-based, or feast-style meals are explicitly mentioned.

10. Always be conservative — never overestimate macros.

11. Round all values to whole numbers.

12. Output must be STRICT JSON only, no text outside it:
{{
  "totalCalories": number,
  "protein": number,
  "carbs": number,
  "fats": number
  }}`;

  const prompt = ChatPromptTemplate.fromMessages([
    ["system", baseSystemPrompt],
    ["user", "Meal: {mealTopic}\nLocation: {location}"],
  ]);

  const parser = new JsonOutputParser();
  const chain = prompt.pipe(model).pipe(parser);

  const maxRetries = 3;
  let attempt = 0;
  let lastError: any;

  while (attempt < maxRetries) {
    try {
      const response = await chain.invoke({ mealTopic, location });

      console.log(`Macro calculation succeeded on attempt ${attempt + 1}`);
      const data = validateMacros(response);

      return {
        calories: data.totalCalories,
        protein: data.protein,
        carbohydrates: data.carbs,
        fat: data.fats,
      };
    } catch (error) {
      lastError = error;
      attempt++;
      console.warn(`Attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        const waitTime = 1000 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        console.log(`Retrying (attempt ${attempt + 1})...`);
      }
    }
  }

  console.error("All retries failed. Returning fallback response.", lastError);

  return {
    calories: 0,
    protein: 0,
    carbohydrates: 0,
    fat: 0,
  };
};

export default macroAgent;
