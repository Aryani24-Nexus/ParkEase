
import express from 'express';

import {
  getParkingLocations,
  addParkingLocation,
  updateParkingLocation,
  deleteParkingLocation
} from '../controllers/parkingController.js';

import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Anyone logged in can view parking locations
router.get('/', protect, getParkingLocations);

// Only admin can manage parking locations
router.post('/', protect, admin, addParkingLocation);
router.put('/:id', protect, admin, updateParkingLocation);
router.delete('/:id', protect, admin, deleteParkingLocation);

export default router;
