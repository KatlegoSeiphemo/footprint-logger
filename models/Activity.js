const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Activity name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['transport', 'food', 'energy', 'shopping', 'waste'],
    },
    co2Amount: {
      type: Number,
      required: true,
      min: [0, 'CO2 amount cannot be negative'],
    },
    unit: {
      type: String,
      default: 'kg',
    },
    quantity: {
      type: Number,
      default: 1,
      min: [0.1, 'Quantity must be positive'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes cannot exceed 200 characters'],
    },
    loggedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for efficient queries
activitySchema.index({ user: 1, loggedAt: -1 });
activitySchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Activity', activitySchema);
