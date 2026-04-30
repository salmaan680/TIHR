const Investor = require('../models/Investor');
const createCrudController = require('./crudFactory');
const { notifyRoles } = require('../utils/notificationService');
const { ROLES } = require('../utils/constants');

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];

module.exports = createCrudController({
  model: Investor,
  populate: {
    path: 'user',
    select: 'name email role phone isActive',
  },
  searchFields: ['organizationName', 'contactPerson', 'email', 'phone', 'sector'],
  allowedFilters: ['investorType'],
  buildFilter: async (req) => {
    if (req.user.role === ROLES.INVESTOR) {
      return { user: req.user._id };
    }

    return {};
  },
  preCreate: async (req, payload) => {
    if (req.user.role === ROLES.INVESTOR) {
      payload.user = req.user._id;
      payload.contactPerson = payload.contactPerson || req.user.name;
      payload.email = payload.email || req.user.email;
      payload.phone = payload.phone || req.user.phone || '';
    }

    return payload;
  },
  afterCreate: async (_req, investor) => {
    await notifyRoles({
      roles: adminRoles,
      title: 'New investor profile submitted',
      message: `${investor.organizationName} has been registered and awaits review.`,
      type: 'info',
      link: '/investors',
      meta: { investorId: investor._id },
    });
  },
});
