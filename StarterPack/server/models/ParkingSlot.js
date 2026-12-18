
import mongoose from 'mongoose';

const parkingSlotSchema = new mongoose.Schema(
  {
    parkingLocation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ParkingLocation',
      required: true
    },
    slotNumber: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['available', 'occupied'],
      default: 'available'
    }
  },
  {
    timestamps: true
  }
);

// A slot number must be unique within its parking location.
parkingSlotSchema.index(
  { parkingLocation: 1, slotNumber: 1 },
  { unique: true }
);

const ParkingSlot = mongoose.model('ParkingSlot', parkingSlotSchema);

export default ParkingSlot;
