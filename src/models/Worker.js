const mongoose = require('mongoose');
const { SRI_LANKA_DISTRICTS } = require('../config/constants');

const workerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    name: {
      type: String,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      enum: SRI_LANKA_DISTRICTS,
      index: true
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    latitude: {
      type: Number,
      default: 6.9271,
      index: true
    },
    longitude: {
      type: Number,
      default: 79.8612,
      index: true
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        default: [79.8612, 6.9271]
      }
    },
    experience: {
      type: Number, // Years of experience
      default: 3
    },
    description: {
      type: String,
      default: 'Experienced professional dedicated to delivering high quality service.'
    },
    skills: {
      type: [String],
      default: []
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Hourly rate is required in LKR'],
      default: 1500, // LKR per hour
      min: [200, 'Minimum hourly rate is LKR 200']
    },
    pricing: {
      basePrice: { type: Number, default: 500 },
      hourlyRate: { type: Number, default: 1500 }
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 1,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    verified: {
      type: Boolean,
      default: true,
      index: true
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Verified'
    },
    nicVerification: {
      nicNumber: { type: String, trim: true },
      nicImage: { type: String, default: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=300&q=80' },
      submittedAt: { type: Date, default: Date.now }
    },
    availability: {
      type: Boolean,
      default: true,
      index: true
    },
    workingHours: {
      start: { type: String, default: '08:00 AM' },
      end: { type: String, default: '06:00 PM' },
      days: {
        type: [String],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      }
    },
    certificates: {
      type: [String],
      default: []
    },
    profileImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=300&q=80'
    }
  },
  {
    timestamps: true
  }
);

// Pre-save middleware to synchronize location and hourly rate
workerSchema.pre('save', function (next) {
  if (this.hourlyRate) {
    if (!this.pricing) this.pricing = {};
    this.pricing.hourlyRate = this.hourlyRate;
  }

  // Ensure coordinates and top-level lat/long stay synced
  if (this.location && this.location.coordinates && this.location.coordinates.length === 2) {
    if (!this.longitude) this.longitude = this.location.coordinates[0];
    if (!this.latitude) this.latitude = this.location.coordinates[1];
  } else if (this.latitude && this.longitude) {
    this.location = {
      type: 'Point',
      coordinates: [this.longitude, this.latitude]
    };
  }

  next();
});

module.exports = mongoose.model('Worker', workerSchema);
