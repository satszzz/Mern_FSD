const express = require('express');
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,

} = require('../controller/usercontroller');

router.post('/', createUser);        // POST /api/users
router.get('/', getAllUsers);        // GET /api/users
router.get('/:id', getUserById);     // GET /api/users/:id
router.put('/:id', updateUser);      // PUT /api/users/:id
router.patch('/:id', updateUser);    // PATCH /api/users/:id
router.delete('/:id', deleteUser);   // DELETE /api/users/:id

module.exports = router;