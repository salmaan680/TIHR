const express = require('express');

const controller = require('../controllers/documentController');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.post(
  '/upload',
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INVESTOR, ROLES.HOTEL_OWNER, ROLES.INSPECTOR),
  upload.single('file'),
  controller.uploadDocument,
);

router
  .route('/')
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INVESTOR, ROLES.HOTEL_OWNER, ROLES.INSPECTOR), controller.listItems)
  .post(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.createItem);

router
  .route('/:id')
  .get(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER, ROLES.INVESTOR, ROLES.HOTEL_OWNER, ROLES.INSPECTOR), controller.getItem)
  .put(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.updateItem)
  .patch(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.updateItem)
  .delete(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER), controller.deleteItem);

module.exports = router;
