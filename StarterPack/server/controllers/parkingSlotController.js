
import ParkingSlot from '../models/ParkingSlot.js';
import ParkingLocation from '../models/ParkingLocation.js';

// Get all slots for a parking location
export const getParkingSlots = async (req, res, next) => {
  try {
    const { locationId } = req.params;

    const location = await ParkingLocation.findById(locationId);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking location not found'
      });
    }

    const slots = await ParkingSlot.find({
      parkingLocation: locationId
    }).sort({ slotNumber: 1 });

    res.status(200).json({
      success: true,
      count: slots.length,
      data: slots
    });
  } catch (error) {
    next(error);
  }
};

// Add a parking slot
export const addParkingSlot = async (req, res, next) => {
  try {
    const { locationId } = req.params;
    const { slotNumber, status } = req.body;

    if (!slotNumber?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Slot number is required'
      });
    }

    const location = await ParkingLocation.findById(locationId);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking location not found'
      });
    }

    const slot = await ParkingSlot.create({
      parkingLocation: locationId,
      slotNumber: slotNumber.trim(),
      status: status || 'available'
    });

    res.status(201).json({
      success: true,
      message: 'Parking slot added successfully',
      data: slot
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'This slot number already exists at this location'
      });
    }
    next(error);
  }
};

// Update slot status
export const updateParkingSlot = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['available', 'occupied'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be available or occupied'
      });
    }

    const slot = await ParkingSlot.findById(req.params.slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found'
      });
    }

    slot.status = status;
    await slot.save();

    res.status(200).json({
      success: true,
      message: 'Parking slot updated successfully',
      data: slot
    });
  } catch (error) {
    next(error);
  }
};

// Delete a parking slot
export const deleteParkingSlot = async (req, res, next) => {
  try {
    const slot = await ParkingSlot.findById(req.params.slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Parking slot not found'
      });
    }

    await slot.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Parking slot deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
