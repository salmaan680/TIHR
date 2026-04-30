const mongoose = require('mongoose');

const tourismProjectSchema = new mongoose.Schema(
  {
    investor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Investor',
      required: [true, 'Investor is required'],
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: 0,
    },
    timeline: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['planning', 'approved', 'in-progress', 'completed', 'on-hold'],
      default: 'planning',
    },
    description: {
      type: String,
      trim: true,
    },
    expectedImpact: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('TourismProject', tourismProjectSchema);
