
import express from 'express';

import {
  getParkingSlots,
  addParkingSlot,
  updateParkingSlot,
  deleteParkingSlot
} from '../controllers/parkingSlotController.js';

import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// View slots of a parking location
router.get('/:locationId', protect, getParkingSlots);

// Admin manages parking slots
router.post('/:locationId', protect, admin, addParkingSlot);
router.put('/:slotId', protect, admin, updateParkingSlot);
router.delete('/:slotId', protect, admin, deleteParkingSlot);

export default router;
