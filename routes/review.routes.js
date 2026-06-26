import express from "express";
const router = express.Router();

const {
    addReview,
    getWorkerReviews
} = require("../controllers/review.controller");

router.post("/", addReview);
router.get("/:workerId", getWorkerReviews);

module.exports = router;