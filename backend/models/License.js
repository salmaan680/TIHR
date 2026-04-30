const mongoose = require('mongoose');

const licenseSchema = new mongoose.Schema(
  {
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: [true, 'Hotel is required'],
    },
    licenseNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    licenseType: {
      type: String,
      required: [true, 'License type is required'],
      trim: true,
    },
    issueDate: {
      type: Date,
      required: [true, 'Issue date is required'],
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'issued', 'expired', 'rejected', 'suspended'],
      default: 'pending',
    },
    compliance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Compliance',
    },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    fee: {
      type: Number,
      default: 0,
      min: 0,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('License', licenseSchema);
