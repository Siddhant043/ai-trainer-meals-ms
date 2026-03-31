import { AuthenticatedRequest } from "../middleware/checkAuth";
import catchAsync from "../config/catchAsync";
import { Response, NextFunction, Request } from "express";
import Meal from "../models/meal";
import { publishToQueue } from "../config/rabbitmq";
import { config } from "../config/env";
import axios from "axios";

export const createMeal = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({
        status: "fail",
        message: "User not found",
      });
      return;
    }
    const mealTopic = req.body.mealTopic;
    const dailyNutritionId = req.body.dailyNutritionId;
    if (!mealTopic || !dailyNutritionId) {
      res.status(400).json({
        status: "fail",
        message: "Meal topic and daily nutrition id are required",
      });
      return;
    }
    const meal = await Meal.create({ ...req.body, userId });
    await publishToQueue(
      config.MEAL_QUEUE,
      JSON.stringify({ mealTopic, mealId: meal._id })
    );
    res.status(201).json({ meal });
  }
);

export const getMeals = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const meals = await Meal.find();
    res.status(200).json({ meals });
  }
);

export const getMealsHistoryByUserId = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const {
      startDate = new Date("2025-01-01").setHours(0, 0, 0, 0),
      endDate = new Date().setHours(0, 0, 0, 0),
      page = 1,
      limit = 10,
    } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const meals = await Meal.find({
      userId: req.user?._id,
      createdAt: {
        $gte: startDate
          ? new Date(new Date(startDate as string).setHours(0, 0, 0, 0))
          : new Date(startDate as string),
        $lte: endDate
          ? new Date(new Date(endDate as string).setHours(23, 59, 59, 999))
          : new Date(new Date(startDate as string).setHours(23, 59, 59, 999)),
      },
    })
      .skip(skip)
      .limit(parseInt(limit as string))
      .sort({ createdAt: -1 });

    res.status(200).json({ meals });
  }
);

export const getMeal = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const meal = await Meal.findById(req.params.id);
    res.status(200).json({ meal });
  }
);

export const getMealsByUserId = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const meals = await Meal.find({ userId: req.user?._id });
    res.status(200).json({ meals });
  }
);
export const getTodaysMealsByUserId = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const meals = await Meal.find({
      userId: req.user?._id,
      createdAt: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lte: new Date(new Date().setHours(23, 59, 59, 999)),
      },
    });
    res.status(200).json({ meals });
  }
);

export const getTodaysTotalMacrosByUserId = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const meals = await Meal.find({
      userId: req.user?._id,
      createdAt: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lte: new Date(new Date().setHours(23, 59, 59, 999)),
      },
    });
    const totalMacros = meals.reduce(
      (acc, meal) => {
        return {
          calories: acc.calories + meal.macros.calories,
          protein: acc.protein + meal.macros.protein,
          carbs: acc.carbs + meal.macros.carbohydrates,
          fat: acc.fat + meal.macros.fat,
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    res.status(200).json({ totalMacros });
  }
);

export const updateMealByUserId = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const meal = await Meal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.status(200).json({ meal });
  }
);
export const deleteMealByUserId = catchAsync(
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const deletedMeal = await Meal.findByIdAndDelete({
      _id: req.params.id,
      userId: req.user?._id,
    });
    await publishToQueue(
      config.NUTRITION_QUEUE,
      JSON.stringify({
        task: "remove-meal-from-daily-nutrition",
        meal: deletedMeal,
      })
    );
    res.status(200).json({ message: "Meal deleted successfully" });
  }
);
