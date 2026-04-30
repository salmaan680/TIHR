const mongoose = require('mongoose');

const hotelCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Category code is required'],
      trim: true,
      uppercase: true,
      unique: true,
    },
    starRating: {
      type: Number,
      min: 1,
      max: 5,
      required: [true, 'Star rating is required'],
    },
    description: {
      type: String,
      trim: true,
    },
    requirements: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('HotelCategory', hotelCategorySchema);
