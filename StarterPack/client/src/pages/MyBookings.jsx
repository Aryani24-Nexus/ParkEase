
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import { QRCodeSVG } from 'qrcode.react';
import {
  CalendarDays,
  Clock,
  MapPin,
  CarFront,
  CalendarCheck,
  Trash2,
  QrCode
} from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const savedBookings = JSON.parse(
      localStorage.getItem('parkEaseBookings') || '[]'
    );

    setBookings(savedBookings);
  }, []);

  const cancelBooking = (index) => {
    const updatedBookings = bookings.filter(
      (_, bookingIndex) => bookingIndex !== index
    );

    setBookings(updatedBookings);

    localStorage.setItem(
      'parkEaseBookings',
      JSON.stringify(updatedBookings)
    );
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen -m-6 md:-m-8 p-5 md:p-8 bg-slate-100 text-slate-800">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            My Bookings
          </h1>
          <p className="text-slate-600 mt-2">
            View and manage your parking reservations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <CalendarCheck className="text-indigo-600 mb-3" size={28} />
            <p className="text-slate-500 text-sm">Total Bookings</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-1">
              {bookings.length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <CarFront className="text-emerald-600 mb-3" size={28} />
            <p className="text-slate-500 text-sm">Reserved Slots</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-1">
              {bookings.length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <MapPin className="text-amber-500 mb-3" size={28} />
            <p className="text-slate-500 text-sm">Parking Location</p>
            <h2 className="text-xl font-bold text-slate-900 mt-2">
              {bookings[0]?.location || 'No Location'}
            </h2>
          </div>

        </div>

        {bookings.length === 0 ? (

          <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-200">
            <CalendarDays
              size={48}
              className="mx-auto text-slate-400 mb-4"
            />
            <h2 className="text-xl font-bold text-slate-800">
              No Bookings Yet
            </h2>
            <p className="text-slate-500 mt-2">
              Your confirmed parking reservations will appear here.
            </p>
          </div>

        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {bookings.map((booking, index) => (

              <div
                key={booking.id || index}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200"
              >

                <div className="flex justify-between items-center gap-3 mb-6">
                  <h2 className="text-lg font-bold text-indigo-700">
                    Booking #{String(index + 1).padStart(3, '0')}
                  </h2>

                  <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">
                    {booking.status || 'Confirmed'}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-5">
                  {booking.location}
                </h3>

                <div className="space-y-4 text-slate-600">

                  <div className="flex items-center gap-3">
                    <CalendarDays size={19} className="text-indigo-600" />
                    <span>{booking.date}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock size={19} className="text-indigo-600" />
                    <span>
                      {booking.arrival} - {booking.exit}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin size={19} className="text-indigo-600" />
                    <span>{booking.zone} - {booking.slot}</span>
                  </div>

                </div>

                {/* QR Ticket */}
                <div className="border border-dashed border-indigo-300 bg-indigo-50 rounded-xl mt-6 p-5 text-center">

                  <div className="flex items-center justify-center gap-2 mb-3">
                    <QrCode size={20} className="text-indigo-700" />
                    <h3 className="font-bold text-indigo-800">
                      Your Parking QR Ticket
                    </h3>
                  </div>

                  {booking.id ? (
                    <>
                      <div className="bg-white inline-block p-3 rounded-lg">
                        <QRCodeSVG
                          value={booking.id}
                          size={160}
                          level="H"
                        />
                      </div>

                      <p className="text-sm text-slate-600 mt-3">
                        Booking ID
                      </p>

                      <p className="font-bold text-slate-900 break-all">
                        {booking.id}
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        Keep this QR ticket for your parking reference.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-rose-600">
                      QR ticket unavailable for this booking.
                    </p>
                  )}

                </div>

                <div className="border-t border-slate-200 mt-6 pt-4 flex justify-between items-center">

                  <div>
                    <p className="text-sm text-slate-500">
                      Parking Slot
                    </p>
                    <p className="font-bold text-slate-900">
                      {booking.slot}
                    </p>
                  </div>

                  <button
                    onClick={() => cancelBooking(index)}
                    className="flex items-center gap-2 bg-rose-50 text-rose-600 hover:bg-rose-100 px-4 py-2 rounded-lg text-sm font-semibold"
                  >
                    <Trash2 size={16} />
                    Cancel
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>
    </DashboardLayout>
  );
};

export default MyBookings;
