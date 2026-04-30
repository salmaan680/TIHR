const Compliance = require('../models/Compliance');
const Hotel = require('../models/Hotel');
const createCrudController = require('./crudFactory');
const { createNotification } = require('../utils/notificationService');
const { getOwnedHotelIds } = require('../utils/accessFilters');
const { ROLES } = require('../utils/constants');

const syncHotelCompliance = async (hotelId, status) => {
  if (!hotelId) {
    return;
  }

  await Hotel.findByIdAndUpdate(hotelId, {
    complianceStatus: status,
  });
};

module.exports = createCrudController({
  model: Compliance,
  populate: [
    {
      path: 'hotel',
      populate: [
        {
          path: 'hotelOwner',
          select: 'name email role phone',
        },
        {
          path: 'category',
          select: 'name code starRating',
        },
      ],
    },
    {
      path: 'inspection',
      select: 'status scheduledDate completedDate score',
    },
  ],
  searchFields: ['remarks'],
  buildFilter: async (req) => {
    if (req.user.role === ROLES.HOTEL_OWNER) {
      const hotelIds = await getOwnedHotelIds(req.user._id);
      return { hotel: { $in: hotelIds } };
    }

    return {};
  },
  preUpdate: async (_req, payload) => {
    if (payload.status === 'compliant' && !payload.resolvedAt) {
      payload.resolvedAt = new Date();
    }

    return payload;
  },
  afterCreate: async (_req, compliance) => {
    await syncHotelCompliance(compliance.hotel?._id || compliance.hotel, compliance.status);

    const hotel = await Hotel.findById(compliance.hotel?._id || compliance.hotel).select(
      'hotelOwner name',
    );
    if (hotel?.hotelOwner) {
      await createNotification({
        userId: hotel.hotelOwner,
        title: 'Compliance status updated',
        message: `${hotel.name} compliance is now ${compliance.status}.`,
        type: compliance.status === 'compliant' ? 'success' : 'warning',
        link: '/compliance',
        meta: { complianceId: compliance._id },
      });
    }
  },
  afterUpdate: async (_req, compliance) => {
    await syncHotelCompliance(compliance.hotel?._id || compliance.hotel, compliance.status);

    const hotel = await Hotel.findById(compliance.hotel?._id || compliance.hotel).select(
      'hotelOwner name',
    );
    if (hotel?.hotelOwner) {
      await createNotification({
        userId: hotel.hotelOwner,
        title: 'Compliance record revised',
        message: `${hotel.name} compliance record has been updated to ${compliance.status}.`,
        type: compliance.status === 'compliant' ? 'success' : 'warning',
        link: '/compliance',
        meta: { complianceId: compliance._id },
      });
    }
  },
});
