
import Booking from '../models/Booking.js';
import crypto from 'crypto';

// CREATE BOOKING
export const createBooking = async (req, res) => {
  try {
    const {
      parkingLocation,
      slot,
      bookingDate,
      startTime,
      endTime,
      totalAmount
    } = req.body;

    if (!parkingLocation || !slot || !bookingDate || totalAmount == null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required booking details'
      });
    }

    const booking = await Booking.create({
      user: req.user._id,
      parkingLocation,
      slot,
      bookingDate,
      startTime,
      endTime,
      totalAmount
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET MY BOOKINGS (USER)
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id
    })
      .populate('parkingLocation')
      .populate('slot')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// GET ALL BOOKINGS (ADMIN)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('parkingLocation')
      .populate('slot')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// UPDATE BOOKING STATUS (ADMIN)
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'pending',
      'confirmed',
      'completed',
      'cancelled'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking status'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Do not change a verified booking back to an unverified state
    if (booking.qrVerifiedAt && status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Verified booking status cannot be changed to this status'
      });
    }

    // Generate QR token when booking is confirmed
    if (status === 'confirmed' && !booking.qrTokenHash) {
      const qrToken = crypto.randomBytes(32).toString('hex');

      booking.qrTokenHash = crypto
        .createHash('sha256')
        .update(qrToken)
        .digest('hex');

      // Return token only in this confirmation response
      booking._qrTokenForResponse = qrToken;
    }

    booking.status = status;
    await booking.save();

    const responseBooking = booking.toObject();

    // Do not expose the stored token hash
    delete responseBooking.qrTokenHash;

    if (booking._qrTokenForResponse) {
      responseBooking.qrToken = booking._qrTokenForResponse;
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      booking: responseBooking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// VERIFY BOOKING QR (ADMIN)
export const verifyBookingQR = async (req, res) => {
  try {
    const { qrToken } = req.body;

    if (!qrToken || typeof qrToken !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'QR token is required'
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(qrToken)
      .digest('hex');

    // Atomic update prevents the same QR being accepted twice
    const booking = await Booking.findOneAndUpdate(
      {
        qrTokenHash: tokenHash,
        status: 'confirmed',
        qrVerifiedAt: null
      },
      {
        $set: {
          qrVerifiedAt: new Date(),
          qrVerifiedBy: req.user._id
        }
      },
      {
        new: true
      }
    )
      .select('+qrTokenHash')
      .populate('user', 'name email')
      .populate('parkingLocation')
      .populate('slot');

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: 'Invalid, already used, or unconfirmed QR code'
      });
    }

    const responseBooking = booking.toObject();
    delete responseBooking.qrTokenHash;

    res.status(200).json({
      success: true,
      message: 'QR verified successfully. Entry approved.',
      booking: responseBooking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
