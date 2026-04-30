const User = require('../models/User');
const Investor = require('../models/Investor');
const InvestmentApplication = require('../models/InvestmentApplication');
const TourismProject = require('../models/TourismProject');
const Hotel = require('../models/Hotel');
const License = require('../models/License');
const Inspection = require('../models/Inspection');
const Compliance = require('../models/Compliance');
const Document = require('../models/Document');
const Incentive = require('../models/Incentive');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { getInvestorProfile, getOwnedHotelIds } = require('../utils/accessFilters');
const { ROLES } = require('../utils/constants');

const aggregateStatus = async (Model, match = {}) => {
  const data = await Model.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  return data.reduce((acc, item) => {
    acc[item._id || 'unknown'] = item.count;
    return acc;
  }, {});
};

const getSummary = asyncHandler(async (req, res) => {
  const role = req.user.role;
  const unreadNotifications = await Notification.countDocuments({
    user: req.user._id,
    status: 'unread',
  });
  const recentNotifications = await Notification.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(5);

  let cards = [];
  let charts = {};

  if ([ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER].includes(role)) {
    const [
      totalUsers,
      totalInvestors,
      totalApplications,
      totalProjects,
      totalHotels,
      totalLicenses,
      totalInspections,
      totalCompliance,
      totalDocuments,
      totalIncentives,
      applicationStatus,
      licenseStatus,
      inspectionStatus,
      complianceStatus,
    ] = await Promise.all([
      User.countDocuments(),
      Investor.countDocuments(),
      InvestmentApplication.countDocuments(),
      TourismProject.countDocuments(),
      Hotel.countDocuments(),
      License.countDocuments(),
      Inspection.countDocuments(),
      Compliance.countDocuments(),
      Document.countDocuments(),
      Incentive.countDocuments(),
      aggregateStatus(InvestmentApplication),
      aggregateStatus(License),
      aggregateStatus(Inspection),
      aggregateStatus(Compliance),
    ]);

    cards = [
      { label: 'Users', value: totalUsers, accent: 'primary' },
      { label: 'Investors', value: totalInvestors, accent: 'secondary' },
      { label: 'Applications', value: totalApplications, accent: 'success' },
      { label: 'Hotels', value: totalHotels, accent: 'warning' },
      { label: 'Licenses', value: totalLicenses, accent: 'primary' },
      { label: 'Inspections', value: totalInspections, accent: 'secondary' },
      { label: 'Compliance Cases', value: totalCompliance, accent: 'warning' },
      { label: 'Unread Alerts', value: unreadNotifications, accent: 'danger' },
    ];

    charts = {
      applications: applicationStatus,
      licenses: licenseStatus,
      inspections: inspectionStatus,
      compliance: complianceStatus,
      totals: {
        projects: totalProjects,
        documents: totalDocuments,
        incentives: totalIncentives,
      },
    };
  }

  if (role === ROLES.INVESTOR) {
    const investor = await getInvestorProfile(req.user._id);
    const investorId = investor?._id;
    const [
      totalApplications,
      totalProjects,
      totalDocuments,
      applicationStatus,
      projectStatus,
    ] = await Promise.all([
      InvestmentApplication.countDocuments({ investor: investorId }),
      TourismProject.countDocuments({ investor: investorId }),
      Document.countDocuments({ uploadedBy: req.user._id }),
      aggregateStatus(InvestmentApplication, { investor: investorId }),
      aggregateStatus(TourismProject, { investor: investorId }),
    ]);

    cards = [
      { label: 'Investor Profile', value: investor ? 'Active' : 'Missing', accent: 'primary' },
      { label: 'Applications', value: totalApplications, accent: 'secondary' },
      { label: 'Projects', value: totalProjects, accent: 'success' },
      { label: 'Documents', value: totalDocuments, accent: 'warning' },
      { label: 'Unread Alerts', value: unreadNotifications, accent: 'danger' },
    ];

    charts = {
      applications: applicationStatus,
      projects: projectStatus,
    };
  }

  if (role === ROLES.HOTEL_OWNER) {
    const hotelIds = await getOwnedHotelIds(req.user._id);
    const [
      totalHotels,
      totalLicenses,
      totalInspections,
      totalCompliance,
      totalDocuments,
      hotelStatus,
      licenseStatus,
      complianceStatus,
    ] = await Promise.all([
      Hotel.countDocuments({ hotelOwner: req.user._id }),
      License.countDocuments({ hotel: { $in: hotelIds } }),
      Inspection.countDocuments({ hotel: { $in: hotelIds } }),
      Compliance.countDocuments({ hotel: { $in: hotelIds } }),
      Document.countDocuments({ uploadedBy: req.user._id }),
      aggregateStatus(Hotel, { hotelOwner: req.user._id }),
      aggregateStatus(License, { hotel: { $in: hotelIds } }),
      aggregateStatus(Compliance, { hotel: { $in: hotelIds } }),
    ]);

    cards = [
      { label: 'Registered Hotels', value: totalHotels, accent: 'primary' },
      { label: 'Licenses', value: totalLicenses, accent: 'success' },
      { label: 'Inspections', value: totalInspections, accent: 'secondary' },
      { label: 'Compliance Cases', value: totalCompliance, accent: 'warning' },
      { label: 'Documents', value: totalDocuments, accent: 'primary' },
      { label: 'Unread Alerts', value: unreadNotifications, accent: 'danger' },
    ];

    charts = {
      hotels: hotelStatus,
      licenses: licenseStatus,
      compliance: complianceStatus,
    };
  }

  if (role === ROLES.INSPECTOR) {
    const [assignedInspections, completedInspections, inspectionStatus] = await Promise.all([
      Inspection.countDocuments({ inspector: req.user._id }),
      Inspection.countDocuments({ inspector: req.user._id, status: 'completed' }),
      aggregateStatus(Inspection, { inspector: req.user._id }),
    ]);

    cards = [
      { label: 'Assigned Inspections', value: assignedInspections, accent: 'primary' },
      { label: 'Completed Reports', value: completedInspections, accent: 'success' },
      { label: 'Pending Reviews', value: inspectionStatus.scheduled || 0, accent: 'warning' },
      { label: 'Unread Alerts', value: unreadNotifications, accent: 'danger' },
    ];

    charts = {
      inspections: inspectionStatus,
    };
  }

  res.json({
    role,
    generatedAt: new Date(),
    cards,
    charts,
    recentNotifications,
  });
});

module.exports = {
  getSummary,
};
