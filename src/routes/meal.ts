import express from "express";
import {
  createMeal,
  deleteMealByUserId,
  getMeal,
  getMeals,
  getMealsByUserId,
  getMealsHistoryByUserId,
  getTodaysMealsByUserId,
  updateMealByUserId,
} from "../controllers/meal";
import { checkAuth } from "../middleware/checkAuth";

const router = express.Router();

router.post("/", checkAuth, createMeal);
router.get("/", getMeals);
router.get("/user", checkAuth, getMealsByUserId);
router.get("/user/today", checkAuth, getTodaysMealsByUserId);
router.get("/user/history", checkAuth, getMealsHistoryByUserId);
router.get("/:id", checkAuth, getMeal);
router.patch("/:id", checkAuth, updateMealByUserId);
router.delete("/:id", checkAuth, deleteMealByUserId);

export default router;
