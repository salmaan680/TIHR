const mongoose = require('mongoose');

const complianceSchema = new mongoose.Schema(
  {
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: [true, 'Hotel is required'],
    },
    inspection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inspection',
    },
    level: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'compliant', 'non-compliant', 'remediation'],
      default: 'pending',
    },
    issues: {
      type: [String],
      default: [],
    },
    dueDate: Date,
    resolvedAt: Date,
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Compliance', complianceSchema);
