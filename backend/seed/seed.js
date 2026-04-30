const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Investor = require('../models/Investor');
const InvestmentApplication = require('../models/InvestmentApplication');
const TourismProject = require('../models/TourismProject');
const HotelCategory = require('../models/HotelCategory');
const Hotel = require('../models/Hotel');
const Inspection = require('../models/Inspection');
const Compliance = require('../models/Compliance');
const License = require('../models/License');
const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Incentive = require('../models/Incentive');
const { ROLES } = require('../utils/constants');

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      Notification.deleteMany(),
      Document.deleteMany(),
      License.deleteMany(),
      Compliance.deleteMany(),
      Inspection.deleteMany(),
      Hotel.deleteMany(),
      HotelCategory.deleteMany(),
      TourismProject.deleteMany(),
      InvestmentApplication.deleteMany(),
      Investor.deleteMany(),
      User.deleteMany(),
      Incentive.deleteMany(),
    ]);

    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'superadmin@tourism.gov',
      password: 'Password123',
      role: ROLES.SUPER_ADMIN,
      phone: '+254700000001',
    });

    const adminOfficer = await User.create({
      name: 'Admin Officer',
      email: 'adminofficer@tourism.gov',
      password: 'Password123',
      role: ROLES.ADMIN_OFFICER,
      phone: '+254700000002',
      createdBy: superAdmin._id,
    });

    const investorUser = await User.create({
      name: 'Amina Mwangi',
      email: 'investor@example.com',
      password: 'Password123',
      role: ROLES.INVESTOR,
      phone: '+254700000003',
      createdBy: superAdmin._id,
    });

    const hotelOwner = await User.create({
      name: 'David Otieno',
      email: 'hotelowner@example.com',
      password: 'Password123',
      role: ROLES.HOTEL_OWNER,
      phone: '+254700000004',
      createdBy: superAdmin._id,
    });

    const inspector = await User.create({
      name: 'Grace Naliaka',
      email: 'inspector@example.com',
      password: 'Password123',
      role: ROLES.INSPECTOR,
      phone: '+254700000005',
      createdBy: superAdmin._id,
    });

    const investor = await Investor.create({
      user: investorUser._id,
      organizationName: 'Savannah Eco Ventures',
      contactPerson: investorUser.name,
      email: investorUser.email,
      phone: investorUser.phone,
      nationality: 'Kenyan',
      address: 'Nairobi, Kenya',
      sector: 'Eco Tourism',
      investorType: 'local',
      status: 'approved',
      notes: 'Priority investor focused on conservation tourism.',
    });

    const premiumCategory = await HotelCategory.create({
      name: 'Premium Safari Lodge',
      code: 'PSL',
      starRating: 5,
      description: 'Luxury lodge category for high-end safari destinations.',
      requirements: ['Fire safety compliance', 'Certified waste management', '24/7 medical access'],
      status: 'active',
    });

    const hotel = await Hotel.create({
      hotelOwner: hotelOwner._id,
      name: 'Rift Valley Retreat',
      registrationNumber: 'HTL-2026-001',
      location: 'Naivasha',
      category: premiumCategory._id,
      rooms: 84,
      status: 'verified',
      contactEmail: hotelOwner.email,
      contactPhone: hotelOwner.phone,
      amenities: ['Spa', 'Conference center', 'Infinity pool'],
      complianceStatus: 'under-review',
      description: 'Lakeside retreat targeting conference and leisure tourism.',
    });

    const application = await InvestmentApplication.create({
      investor: investor._id,
      projectTitle: 'Maasai Mara Eco Resort',
      investmentType: 'Hospitality',
      amount: 4200000,
      location: 'Narok County',
      description: 'Sustainable eco-resort blending conservation with premium travel experiences.',
      projectedJobs: 180,
      status: 'under-review',
      submittedAt: new Date(),
      reviewedBy: adminOfficer._id,
      reviewNotes: 'Site impact study under evaluation.',
    });

    await TourismProject.create({
      investor: investor._id,
      name: 'Coastal Heritage Boardwalk',
      category: 'Cultural Tourism',
      location: 'Mombasa',
      budget: 1800000,
      timeline: '18 months',
      status: 'approved',
      description: 'A walkable cultural experience integrating food, performance, and artisan trade.',
      expectedImpact: 'Increase local SME income and extend overnight stays.',
    });

    const inspection = await Inspection.create({
      hotel: hotel._id,
      inspector: inspector._id,
      scheduledDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'scheduled',
      score: 0,
      findings: 'Initial inspection scheduled.',
      recommendations: 'Prepare fire safety certification and staff roster.',
    });

    const compliance = await Compliance.create({
      hotel: hotel._id,
      inspection: inspection._id,
      level: 'medium',
      status: 'remediation',
      issues: ['Incomplete emergency signage', 'Waste audit documentation pending'],
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      remarks: 'Hotel has responded positively and is addressing the listed findings.',
    });

    await License.create({
      hotel: hotel._id,
      licenseNumber: 'LIC-2026-100001',
      licenseType: 'Tourism Operating License',
      issueDate: new Date(),
      expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)),
      status: 'pending',
      compliance: compliance._id,
      issuedBy: adminOfficer._id,
      fee: 1250,
      remarks: 'Pending completion of remediation items.',
    });

    await Document.create({
      name: 'Investment Proposal',
      type: 'proposal',
      path: '/uploads/sample-investment-proposal.pdf',
      ownerModel: 'InvestmentApplication',
      ownerId: application._id,
      uploadedBy: investorUser._id,
      status: 'verified',
      notes: 'Investor business case and projected return analysis.',
      mimeType: 'application/pdf',
      size: 248000,
    });

    await Notification.insertMany([
      {
        user: investorUser._id,
        title: 'Application under review',
        message: 'Your Maasai Mara Eco Resort application is being reviewed by the admin office.',
        type: 'warning',
        status: 'unread',
      },
      {
        user: hotelOwner._id,
        title: 'Inspection scheduled',
        message: 'Rift Valley Retreat inspection has been scheduled for next week.',
        type: 'info',
        status: 'unread',
      },
      {
        user: inspector._id,
        title: 'New assignment',
        message: 'You have been assigned a new hotel inspection for Rift Valley Retreat.',
        type: 'success',
        status: 'unread',
      },
    ]);

    await Incentive.insertMany([
      {
        name: 'Green Tourism Tax Rebate',
        category: 'Tax Incentive',
        description: 'Tax rebate for projects implementing verifiable green energy systems.',
        eligibility: 'Applies to investors delivering at least 25% renewable energy use on-site.',
        benefitType: 'Tax Rebate',
        benefitValue: '15% corporate tax rebate',
        status: 'active',
        applicationWindowStart: new Date(),
        applicationWindowEnd: new Date(new Date().setMonth(new Date().getMonth() + 3)),
      },
      {
        name: 'Destination Workforce Grant',
        category: 'Grant',
        description: 'Capacity-building grant for hospitality employers operating in emerging destinations.',
        eligibility: 'Hotels and tourism ventures hiring 50+ local employees.',
        benefitType: 'Training Grant',
        benefitValue: 'Up to USD 50,000',
        status: 'active',
        applicationWindowStart: new Date(),
        applicationWindowEnd: new Date(new Date().setMonth(new Date().getMonth() + 4)),
      },
    ]);

    console.log('Seed completed successfully.');
    console.log('Demo accounts:');
    console.log('superadmin@tourism.gov / Password123');
    console.log('adminofficer@tourism.gov / Password123');
    console.log('investor@example.com / Password123');
    console.log('hotelowner@example.com / Password123');
    console.log('inspector@example.com / Password123');
    process.exit(0);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seed();
