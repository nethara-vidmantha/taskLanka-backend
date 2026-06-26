import mongoose from "mongoose";

const workerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    category: {
      type: String,
      required: true,
    },

    experience: {
      type: Number,
      default: 0,
    },

    description: {
      type: String,
      default: "",
    },

    district: {
      type: String,
      required: true,
    },

    hourlyRate: {
      type: Number,
      default: 0,
    },

    availability: {
      type: Boolean,
      default: true,
    },

    workingHours: {
      start: {
        type: String,
        default: "08:00",
      },
      end: {
        type: String,
        default: "17:00",
      },
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalReviews: {
      type: Number,
      default: 0,
    },

    verified: {
      type: Boolean,
      default: false,
    },

    certificates: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Worker", workerSchema);