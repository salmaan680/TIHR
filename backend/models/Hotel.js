const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    hotelOwner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Hotel owner is required'],
    },
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
      trim: true,
    },
    registrationNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HotelCategory',
    },
    rooms: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected', 'active'],
      default: 'pending',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    contactPhone: {
      type: String,
      trim: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    complianceStatus: {
      type: String,
      enum: ['pending', 'compliant', 'non-compliant', 'under-review'],
      default: 'pending',
    },
    description: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Hotel', hotelSchema);
