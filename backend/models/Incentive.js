const mongoose = require('mongoose');

const incentiveSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Incentive name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    eligibility: {
      type: String,
      trim: true,
    },
    benefitType: {
      type: String,
      trim: true,
    },
    benefitValue: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'closed'],
      default: 'draft',
    },
    applicationWindowStart: Date,
    applicationWindowEnd: Date,
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Incentive', incentiveSchema);
