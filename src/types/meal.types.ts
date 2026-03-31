import { Schema } from "mongoose";

interface IMeal {
  _id: Schema.Types.ObjectId;
  mealTopic: string;
  mealDescription: string;
  mealImage?: string;
  macros: {
    calories: number;
    protein: number;
    carbohydrates: number;
    fat: number;
  };
  dailyNutritionId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  isDeleted: boolean;
  find: Function;
  select: Function;
}

export default IMeal;
