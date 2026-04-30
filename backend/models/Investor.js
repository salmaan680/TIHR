const mongoose = require('mongoose');

const investorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true,
    },
    organizationName: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
    },
    contactPerson: {
      type: String,
      required: [true, 'Contact person is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
    },
    nationality: {
      type: String,
      trim: true,
      default: 'Kenyan',
    },
    address: {
      type: String,
      trim: true,
    },
    sector: {
      type: String,
      trim: true,
      default: 'Tourism',
    },
    investorType: {
      type: String,
      enum: ['local', 'foreign', 'joint'],
      default: 'local',
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'active'],
      default: 'pending',
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Investor', investorSchema);
