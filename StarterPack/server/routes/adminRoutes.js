
import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/dashboard', protect, admin, (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to ParkEase Admin Dashboard',
    admin: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
});

export default router;
