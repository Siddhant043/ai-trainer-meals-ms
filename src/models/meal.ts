import mongoose, { Schema } from "mongoose";
import { IMeal } from "../types";

export const MealSchema: Schema<IMeal> = new Schema<IMeal>(
  {
    mealTopic: {
      type: String,
    },
    mealDescription: {
      type: String,
    },
    mealImage: {
      type: String,
    },
    macros: {
      calories: {
        type: Number,
      },
      protein: {
        type: Number,
      },
      carbohydrates: {
        type: Number,
      },
      fat: {
        type: Number,
      },
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dailyNutritionId: {
      type: Schema.Types.ObjectId,
      ref: "DailyNutrition",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

MealSchema.pre<IMeal>(/^find/, function (next) {
  this.find({ isActive: { $ne: false }, isDeleted: { $ne: true } });
  next();
});

MealSchema.pre<IMeal>(/^find/, function (next) {
  this.select("-isActive -isDeleted -__v");
  next();
});

const Meal = mongoose.model<IMeal>("Meal", MealSchema);
export default Meal;
