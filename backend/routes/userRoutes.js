const express = require('express');

const {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN_OFFICER));

router.route('/').get(listUsers).post(createUser);
router.route('/:id').get(getUser).put(updateUser).patch(updateUser).delete(deleteUser);

module.exports = router;
