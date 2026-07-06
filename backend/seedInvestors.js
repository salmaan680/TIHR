require('dotenv').config();
const mongoose = require('mongoose');
const Investor = require('./models/Investor');

const investors = [
  {
    organizationName: 'Serena Hotels Ltd',
    contactPerson: 'Jane Doe',
    email: 'jane.doe@serenahotels.com',
    phone: '+254700111222',
    nationality: 'Kenyan',
    address: 'Nairobi, Kenya',
    sector: 'Hospitality',
    investorType: 'local',
    status: 'active',
  },
  {
    organizationName: 'Global Tourism Ventures',
    contactPerson: 'Michael Smith',
    email: 'msmith@globaltourism.com',
    phone: '+442079460958',
    nationality: 'British',
    address: 'London, UK',
    sector: 'Eco-Tourism',
    investorType: 'foreign',
    status: 'approved',
  },
  {
    organizationName: 'Safari Lodge Co',
    contactPerson: 'Sarah Jenkins',
    email: 's.jenkins@safarilodge.co.ke',
    phone: '+254711222333',
    nationality: 'Kenyan',
    address: 'Maasai Mara, Kenya',
    sector: 'Wildlife Tourism',
    investorType: 'local',
    status: 'pending',
  },
  {
    organizationName: 'AfriResorts Joint Venture',
    contactPerson: 'Ahmed Hassan',
    email: 'ahassan@afriresorts.com',
    phone: '+971501234567',
    nationality: 'Emirati',
    address: 'Dubai, UAE',
    sector: 'Resorts & Spa',
    investorType: 'joint',
    status: 'active',
  },
  {
    organizationName: 'Coastal Getaways Inc',
    contactPerson: 'David Mwangi',
    email: 'david@coastalgetaways.co.ke',
    phone: '+254722333444',
    nationality: 'Kenyan',
    address: 'Mombasa, Kenya',
    sector: 'Beach Tourism',
    investorType: 'local',
    status: 'rejected',
  },
  {
    organizationName: 'Nomad Travels',
    contactPerson: 'Fatuma Ali',
    email: 'fatuma@nomadtravels.com',
    phone: '+254733444555',
    nationality: 'Kenyan',
    address: 'Lamu, Kenya',
    sector: 'Cultural Tourism',
    investorType: 'local',
    status: 'draft',
  }
];

const seedInvestors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding investors...');

    await Investor.deleteMany({}); // Clear existing to prevent duplicates during testing
    console.log('Existing investors cleared.');

    await Investor.insertMany(investors);
    console.log('Sample investors added successfully!');

    process.exit();
  } catch (error) {
    console.error('Error seeding investors:', error.message);
    process.exit(1);
  }
};

seedInvestors();
