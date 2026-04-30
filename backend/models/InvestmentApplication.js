const mongoose = require('mongoose');

const investmentApplicationSchema = new mongoose.Schema(
  {
    investor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Investor',
      required: [true, 'Investor is required'],
    },
    projectTitle: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    investmentType: {
      type: String,
      required: [true, 'Investment type is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Investment amount is required'],
      min: 0,
    },
    location: {
      type: String,
      required: [true, 'Project location is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    projectedJobs: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['submitted', 'under-review', 'approved', 'rejected'],
      default: 'submitted',
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewNotes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('InvestmentApplication', investmentApplicationSchema);
