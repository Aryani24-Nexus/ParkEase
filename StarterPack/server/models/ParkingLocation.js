import mongoose from 'mongoose';

const parkingLocationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Parking location name is required'],
      trim: true
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    city: {
      type: String,
      default: 'Hyderabad',
      trim: true
    },
    totalSlots: {
      type: Number,
      required: true,
      min: 1
    },
    availableSlots: {
      type: Number,
      required: true,
      min: 0
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

const ParkingLocation = mongoose.model(
  'ParkingLocation',
  parkingLocationSchema
);

export default ParkingLocation;