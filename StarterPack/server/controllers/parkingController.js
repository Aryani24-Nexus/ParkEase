import ParkingLocation from '../models/ParkingLocation.js';

// @desc Get all parking locations
// @route GET /api/parking
export const getParkingLocations = async (req, res, next) => {
  try {
    const locations = await ParkingLocation.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: locations.length,
      data: locations
    });
  } catch (error) {
    next(error);
  }
};

// @desc Add a parking location
// @route POST /api/parking
export const addParkingLocation = async (req, res, next) => {
  try {
    const {
      name,
      address,
      city,
      totalSlots,
      availableSlots,
      pricePerHour
    } = req.body;

    if (
      !name?.trim() ||
      !address?.trim() ||
      totalSlots === undefined ||
      availableSlots === undefined ||
      pricePerHour === undefined ||
      totalSlots === '' ||
      availableSlots === '' ||
      pricePerHour === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const total = Number(totalSlots);
    const available = Number(availableSlots);
    const price = Number(pricePerHour);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(available) ||
      !Number.isFinite(price) ||
      total < 1 ||
      available < 0 ||
      available > total ||
      price < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid slot and price values'
      });
    }

    const location = await ParkingLocation.create({
      name: name.trim(),
      address: address.trim(),
      city: city?.trim() || 'Hyderabad',
      totalSlots: total,
      availableSlots: available,
      pricePerHour: price
    });

    res.status(201).json({
      success: true,
      message: 'Parking location added successfully',
      data: location
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update a parking location
// @route PUT /api/parking/:id
export const updateParkingLocation = async (req, res, next) => {
  try {
    const location = await ParkingLocation.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking location not found'
      });
    }

    const { name, address, city, totalSlots, availableSlots, pricePerHour, status } = req.body;

    if (name !== undefined) location.name = name.trim();
    if (address !== undefined) location.address = address.trim();
    if (city !== undefined) location.city = city.trim();

    if (totalSlots !== undefined) {
      location.totalSlots = Number(totalSlots);
    }

    if (availableSlots !== undefined) {
      location.availableSlots = Number(availableSlots);
    }

    if (pricePerHour !== undefined) {
      location.pricePerHour = Number(pricePerHour);
    }

    if (status !== undefined) {
      location.status = status;
    }

    if (
      !location.name ||
      !location.address ||
      !Number.isFinite(location.totalSlots) ||
      !Number.isFinite(location.availableSlots) ||
      !Number.isFinite(location.pricePerHour) ||
      location.totalSlots < 1 ||
      location.availableSlots < 0 ||
      location.availableSlots > location.totalSlots ||
      location.pricePerHour < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid parking details'
      });
    }

    const updatedLocation = await location.save();

    res.status(200).json({
      success: true,
      message: 'Parking location updated successfully',
      data: updatedLocation
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete a parking location
// @route DELETE /api/parking/:id
export const deleteParkingLocation = async (req, res, next) => {
  try {
    const location = await ParkingLocation.findById(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: 'Parking location not found'
      });
    }

    await location.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Parking location deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};