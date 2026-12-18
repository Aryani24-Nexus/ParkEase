
import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';

import {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  verifyBookingQR
} from '../controllers/bookingController.js';

const router = express.Router();

// USER ROUTES
router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);

// ADMIN ROUTES
router.get('/', protect, admin, getAllBookings);
router.put('/:id/status', protect, admin, updateBookingStatus);
router.post('/verify-qr', protect, admin, verifyBookingQR);

export default router;
