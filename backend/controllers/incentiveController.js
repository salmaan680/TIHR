const Incentive = require('../models/Incentive');
const createCrudController = require('./crudFactory');

module.exports = createCrudController({
  model: Incentive,
  searchFields: ['name', 'category', 'description', 'eligibility', 'benefitType', 'benefitValue'],
  allowedFilters: ['category'],
});
