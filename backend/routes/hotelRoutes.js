const express = require('express');

const controller = require('../controllers/hotelController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.HOTEL_OWNER, ROLES.INSPECTOR));

router.route('/').get(controller.listItems).post(controller.createItem);
router.route('/:id').get(controller.getItem).put(controller.updateItem).patch(controller.updateItem).delete(controller.deleteItem);

module.exports = router;
