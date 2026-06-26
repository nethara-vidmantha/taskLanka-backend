import express from "express";
import Review from "../models/Review.js";
import Booking from "../models/Booking.js";
import Worker from "../models/Worker.js";

const router = express.Router();

// ADD REVIEW
export const addReview = async (req, res) => {
    try {
        const { workerId, bookingId, rating, comment } = req.body;

        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        if (booking.status !== "Completed") {
            return res.status(400).json({ message: "You can only review completed bookings" });
        }

        const existing = await Review.findOne({ bookingId });
        if (existing) {
            return res.status(400).json({ message: "Already reviewed this booking" });
        }

        const review = await Review.create({
            workerId,
            customerId: booking.customerId,
            bookingId,
            rating,
            comment
        });

        // update worker rating
        const reviews = await Review.find({ workerId });

        const avg =
            reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;

        await Worker.findByIdAndUpdate(workerId, {
            rating: avg.toFixed(1)
        });

        res.status(201).json({
            message: "Review added successfully",
            review
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET REVIEWS BY WORKER
export const getWorkerReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            workerId: req.params.workerId
        }).populate("customerId", "name");

        res.json(reviews);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};