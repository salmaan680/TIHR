const express = require('express');

const controller = require('../controllers/licenseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.HOTEL_OWNER, ROLES.INSPECTOR), controller.listItems)
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.createItem);

router
  .route('/:id')
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.HOTEL_OWNER, ROLES.INSPECTOR), controller.getItem)
  .put(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.updateItem)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.updateItem)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.deleteItem);

module.exports = router;
