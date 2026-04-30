const Investor = require('../models/Investor');
const Hotel = require('../models/Hotel');

const getInvestorProfile = async (userId) => Investor.findOne({ user: userId });

const getOwnedHotelIds = async (userId) => {
  const hotels = await Hotel.find({ hotelOwner: userId }).select('_id');
  return hotels.map((hotel) => hotel._id);
};

module.exports = {
  getInvestorProfile,
  getOwnedHotelIds,
};
