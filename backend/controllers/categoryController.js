const HotelCategory = require('../models/HotelCategory');
const createCrudController = require('./crudFactory');

module.exports = createCrudController({
  model: HotelCategory,
  searchFields: ['name', 'code', 'description'],
});
