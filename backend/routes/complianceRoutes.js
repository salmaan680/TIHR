const express = require('express');

const controller = require('../controllers/complianceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INSPECTOR, ROLES.HOTEL_OWNER), controller.listItems)
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INSPECTOR), controller.createItem);

router
  .route('/:id')
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INSPECTOR, ROLES.HOTEL_OWNER), controller.getItem)
  .put(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INSPECTOR), controller.updateItem)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INSPECTOR), controller.updateItem)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.deleteItem);

module.exports = router;
