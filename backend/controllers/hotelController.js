const Hotel = require('../models/Hotel');
const createCrudController = require('./crudFactory');
const { notifyRoles } = require('../utils/notificationService');
const { ROLES } = require('../utils/constants');

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];

module.exports = createCrudController({
  model: Hotel,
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
  searchFields: ['name', 'registrationNumber', 'location', 'contactEmail', 'contactPhone'],
  buildFilter: async (req) => {
    if (req.user.role === ROLES.HOTEL_OWNER) {
      return { hotelOwner: req.user._id };
    }

    return {};
  },
  preCreate: async (req, payload) => {
    if (req.user.role === ROLES.HOTEL_OWNER || !payload.hotelOwner) {
      payload.hotelOwner = req.user._id;
    }

    return payload;
  },
  preUpdate: async (req, payload) => {
    if (req.user.role === ROLES.HOTEL_OWNER) {
      delete payload.status;
      delete payload.complianceStatus;
    }

    return payload;
  },
  afterCreate: async (_req, hotel) => {
    await notifyRoles({
      roles: adminRoles,
      title: 'Hotel registration submitted',
      message: `${hotel.name} has been registered and is awaiting review.`,
      type: 'info',
      link: '/hotels',
      meta: { hotelId: hotel._id },
    });
  },
});
