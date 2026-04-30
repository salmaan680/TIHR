const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Document name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Document type is required'],
      trim: true,
    },
    path: {
      type: String,
      required: [true, 'Document path is required'],
      trim: true,
    },
    ownerModel: {
      type: String,
      enum: [
        'Investor',
        'InvestmentApplication',
        'TourismProject',
        'Hotel',
        'License',
        'Inspection',
        'Compliance',
        'Incentive',
      ],
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    notes: {
      type: String,
      trim: true,
    },
    mimeType: {
      type: String,
      trim: true,
    },
    size: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model('Document', documentSchema);
