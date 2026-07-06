/**
 * Seed Admin Users into PostgreSQL
 * Run with: node seed/seedAdmins.js
 *
 * This seeds the default admin accounts into the PostgreSQL users table.
 * Change the passwords before deploying to production.
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { sequelize, connectPgDB } = require('../config/pgdb');
const PgUser = require('../models/PgUser');
const { ROLES } = require('../utils/constants');

const adminUsers = [
  {
    name: 'Super Administrator',
    email: 'superadmin@tourism.gov',
    password: 'Admin@1234',
    role: ROLES.SUPER_ADMIN,
    phone: '+254700000001',
    isActive: true,
  },
  {
    name: 'Admin Officer',
    email: 'officer@tourism.gov',
    password: 'Admin@1234',
    role: ROLES.ADMIN_OFFICER,
    phone: '+254700000002',
    isActive: true,
  },
  {
    name: 'Test Investor',
    email: 'investor@tourism.gov',
    password: 'Admin@1234',
    role: ROLES.INVESTOR,
    phone: '+254700000003',
    isActive: true,
  },
  {
    name: 'Test Hotel Owner',
    email: 'hotelowner@tourism.gov',
    password: 'Admin@1234',
    role: ROLES.HOTEL_OWNER,
    phone: '+254700000004',
    isActive: true,
  },
  {
    name: 'Test Inspector',
    email: 'inspector@tourism.gov',
    password: 'Admin@1234',
    role: ROLES.INSPECTOR,
    phone: '+254700000005',
    isActive: true,
  },
];

const seed = async () => {
  try {
    await connectPgDB();
    console.log('\n--- Seeding Admin Users to PostgreSQL ---\n');

    let created = 0;
    let skipped = 0;

    for (const userData of adminUsers) {
      const existing = await PgUser.findOne({ where: { email: userData.email } });

      if (existing) {
        console.log(`  SKIP  ${userData.email} (already exists)`);
        skipped++;
      } else {
        await PgUser.create(userData);
        console.log(`  ✓ Created  ${userData.role.padEnd(15)} → ${userData.email}`);
        created++;
      }
    }

    console.log(`\n  Done: ${created} created, ${skipped} skipped.`);
    console.log('  Default password: Admin@1234\n');
  } catch (error) {
    console.error('Seed failed:', error.message);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

seed();
