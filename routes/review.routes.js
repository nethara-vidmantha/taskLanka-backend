import express from "express";
import { addReview, getWorkerReviews } from "../controllers/review.controller.js";

const router = express.Router();

router.post("/", addReview);
router.get("/:workerId", getWorkerReviews);

export default router;