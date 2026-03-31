import Meal from "../models/meal";
import { IMeal } from "../types";

export const updateMeal = async (meal: Partial<IMeal>) => {
  const updatedMeal = await Meal.findByIdAndUpdate(meal._id, meal, {
    new: true,
  });
  return updatedMeal;
};
