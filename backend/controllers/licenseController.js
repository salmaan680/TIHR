const License = require('../models/License');
const Hotel = require('../models/Hotel');
const createCrudController = require('./crudFactory');
const { createNotification } = require('../utils/notificationService');
const { getOwnedHotelIds } = require('../utils/accessFilters');
const { ROLES } = require('../utils/constants');

module.exports = createCrudController({
  model: License,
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
      path: 'compliance',
      select: 'status level dueDate',
    },
    {
      path: 'issuedBy',
      select: 'name email role',
    },
  ],
  searchFields: ['licenseNumber', 'licenseType', 'remarks'],
  buildFilter: async (req) => {
    if (req.user.role === ROLES.HOTEL_OWNER) {
      const hotelIds = await getOwnedHotelIds(req.user._id);
      return { hotel: { $in: hotelIds } };
    }

    return {};
  },
  preCreate: async (req, payload) => {
    payload.issuedBy = req.user._id;
    payload.licenseNumber =
      payload.licenseNumber || `LIC-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
    payload.status = payload.status || 'issued';
    return payload;
  },
  afterCreate: async (_req, license) => {
    const hotel = await Hotel.findById(license.hotel?._id || license.hotel).select('hotelOwner name');

    if (hotel?.hotelOwner) {
      await createNotification({
        userId: hotel.hotelOwner,
        title: 'License issued',
        message: `${hotel.name} has a new ${license.licenseType} license with status ${license.status}.`,
        type: license.status === 'issued' ? 'success' : 'warning',
        link: '/licenses',
        meta: { licenseId: license._id },
      });
    }
  },
});
