const Inspection = require('../models/Inspection');
const Hotel = require('../models/Hotel');
const createCrudController = require('./crudFactory');
const { createNotification, notifyRoles } = require('../utils/notificationService');
const { getOwnedHotelIds } = require('../utils/accessFilters');
const { ROLES } = require('../utils/constants');

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];

module.exports = createCrudController({
  model: Inspection,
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
      path: 'inspector',
      select: 'name email role phone',
    },
  ],
  searchFields: ['findings', 'recommendations'],
  buildFilter: async (req) => {
    if (req.user.role === ROLES.INSPECTOR) {
      return { inspector: req.user._id };
    }

    if (req.user.role === ROLES.HOTEL_OWNER) {
      const hotelIds = await getOwnedHotelIds(req.user._id);
      return { hotel: { $in: hotelIds } };
    }

    return {};
  },
  preCreate: async (req, payload) => {
    if (req.user.role === ROLES.INSPECTOR || !payload.inspector) {
      payload.inspector = req.user._id;
    }

    return payload;
  },
  preUpdate: async (_req, payload) => {
    if (payload.status === 'completed' && !payload.completedDate) {
      payload.completedDate = new Date();
    }

    return payload;
  },
  afterCreate: async (_req, inspection) => {
    const hotel = await Hotel.findById(inspection.hotel?._id || inspection.hotel).select(
      'hotelOwner name',
    );

    const recipients = [inspection.inspector];
    if (hotel?.hotelOwner) {
      recipients.push(hotel.hotelOwner);
    }

    await Promise.all([
      createNotification({
        userId: hotel?.hotelOwner,
        title: 'Inspection scheduled',
        message: `${hotel?.name || 'Your hotel'} has an inspection scheduled.`,
        type: 'warning',
        link: '/inspections',
        meta: { inspectionId: inspection._id },
      }),
      notifyRoles({
        roles: adminRoles,
        title: 'Inspection created',
        message: 'A new inspection has been scheduled.',
        type: 'info',
        link: '/inspections',
        meta: { inspectionId: inspection._id },
      }),
    ]);

    return recipients;
  },
  afterUpdate: async (_req, inspection) => {
    if (inspection.status !== 'completed') {
      return;
    }

    const hotel = await Hotel.findById(inspection.hotel?._id || inspection.hotel).select(
      'hotelOwner name',
    );

    await Promise.all([
      createNotification({
        userId: hotel?.hotelOwner,
        title: 'Inspection completed',
        message: `${hotel?.name || 'Your hotel'} inspection report has been submitted.`,
        type: 'success',
        link: '/inspections',
        meta: { inspectionId: inspection._id },
      }),
      notifyRoles({
        roles: adminRoles,
        title: 'Inspection completed',
        message: 'An inspection report is ready for compliance review.',
        type: 'success',
        link: '/compliance',
        meta: { inspectionId: inspection._id },
      }),
    ]);
  },
});
