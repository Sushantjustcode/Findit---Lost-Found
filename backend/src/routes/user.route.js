const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth.middleware');
const {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    softDeleteUser,
    hardDeleteUser,
} = require('../controllers/user.controller');


const userService = require('../services/user.service');

router.get('/me', protect, async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.user.id);
        res.status(200).json({
            message: 'Authenticated user profile',
            user,
        });
    } catch (error) {
        res.status(200).json({
            message: 'Authenticated user profile',
            user: req.user,
        });
    }
});

router.get('/', getAllUsers);
router.post('/', createUser);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.patch('/:id', updateUser);


router.delete('/sdelete/:id', softDeleteUser);
router.patch('/sdelete/:id', softDeleteUser);

router.delete('/hdelete/:id', hardDeleteUser);
router.delete('/:id', hardDeleteUser);

module.exports = router;
