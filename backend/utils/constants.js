const ROLES = {
  SUPER_ADMIN: 'super-admin',
  ADMIN_OFFICER: 'admin-officer',
  INVESTOR: 'investor',
  HOTEL_OWNER: 'hotel-owner',
  INSPECTOR: 'inspector',
};

const ALL_ROLES = Object.values(ROLES);
const SELF_REGISTRABLE_ROLES = [ROLES.INVESTOR, ROLES.HOTEL_OWNER];

module.exports = {
  ROLES,
  ALL_ROLES,
  SELF_REGISTRABLE_ROLES,
};
