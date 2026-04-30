const TourismProject = require('../models/TourismProject');
const createCrudController = require('./crudFactory');
const { getInvestorProfile } = require('../utils/accessFilters');
const { ROLES } = require('../utils/constants');

const requireInvestorProfile = async (userId) => {
  const investor = await getInvestorProfile(userId);

  if (!investor) {
    const error = new Error('Investor profile not found for this account');
    error.statusCode = 400;
    throw error;
  }

  return investor;
};

module.exports = createCrudController({
  model: TourismProject,
  populate: {
    path: 'investor',
    populate: {
      path: 'user',
      select: 'name email role',
    },
  },
  searchFields: ['name', 'category', 'location', 'description', 'expectedImpact'],
  allowedFilters: ['category'],
  buildFilter: async (req) => {
    if (req.user.role === ROLES.INVESTOR) {
      const investor = await getInvestorProfile(req.user._id);
      return { investor: investor?._id || null };
    }

    return {};
  },
  preCreate: async (req, payload) => {
    if (req.user.role === ROLES.INVESTOR || !payload.investor) {
      const investor = await requireInvestorProfile(req.user._id);
      payload.investor = investor._id;
    }

    return payload;
  },
});
