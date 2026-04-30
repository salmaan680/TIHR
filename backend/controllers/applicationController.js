const InvestmentApplication = require('../models/InvestmentApplication');
const createCrudController = require('./crudFactory');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification, notifyRoles } = require('../utils/notificationService');
const { getInvestorProfile } = require('../utils/accessFilters');
const { ROLES } = require('../utils/constants');

const adminRoles = [ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER];

const requireInvestorProfile = async (userId) => {
  const investor = await getInvestorProfile(userId);

  if (!investor) {
    const error = new Error('Investor profile not found for this account');
    error.statusCode = 400;
    throw error;
  }

  return investor;
};

const baseController = createCrudController({
  model: InvestmentApplication,
  populate: [
    {
      path: 'investor',
      populate: {
        path: 'user',
        select: 'name email role',
      },
    },
    {
      path: 'reviewedBy',
      select: 'name email role',
    },
  ],
  searchFields: ['projectTitle', 'investmentType', 'location', 'description'],
  allowedFilters: ['investmentType'],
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

    payload.status = payload.status || 'submitted';
    payload.submittedAt = payload.submittedAt || new Date();
    return payload;
  },
  preUpdate: async (req, payload) => {
    if (!adminRoles.includes(req.user.role)) {
      delete payload.status;
      delete payload.reviewNotes;
      delete payload.reviewedBy;
    }

    return payload;
  },
  afterCreate: async (_req, application) => {
    await notifyRoles({
      roles: adminRoles,
      title: 'New investment application',
      message: `${application.projectTitle} has been submitted for review.`,
      type: 'info',
      link: '/applications',
      meta: { applicationId: application._id },
    });
  },
});

const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, reviewNotes = '' } = req.body;

  if (!['under-review', 'approved', 'rejected'].includes(status)) {
    const error = new Error('Invalid application status');
    error.statusCode = 400;
    throw error;
  }

  const application = await InvestmentApplication.findById(req.params.id).populate({
    path: 'investor',
    populate: {
      path: 'user',
      select: 'name email',
    },
  });

  if (!application) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  application.status = status;
  application.reviewNotes = reviewNotes;
  application.reviewedBy = req.user._id;
  await application.save();

  if (application.investor?.user?._id) {
    await createNotification({
      userId: application.investor.user._id,
      title: 'Application status updated',
      message: `${application.projectTitle} is now ${status}.`,
      type: status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'warning',
      link: '/applications',
      meta: { applicationId: application._id, status },
    });
  }

  res.json(application);
});

module.exports = {
  ...baseController,
  updateApplicationStatus,
};
