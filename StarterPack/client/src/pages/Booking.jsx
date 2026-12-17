
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { CalendarDays, Clock, MapPin } from 'lucide-react';

const Booking = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const parking = location.state?.parking || {
    name: 'City Center Parking',
    price: 30
  };

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [hours, setHours] = useState(1);
  const [confirmed, setConfirmed] = useState(false);

  const totalAmount = parking.price * hours;

  const handleBooking = (e) => {
    e.preventDefault();
    setConfirmed(true);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-white">Book Parking</h1>
          <p className="text-slate-400 mt-2">
            Select your date and time to reserve a parking slot.
          </p>
        </div>

        {confirmed ? (
          <div className="bg-slate-800 border border-green-500/30 rounded-xl p-8 text-center">
            <h2 className="text-2xl font-bold text-green-400">
              Booking Confirmed!
            </h2>
            <p className="text-slate-300 mt-3">
              Your demo booking has been submitted successfully.
            </p>
            <p className="text-white mt-4">
              {parking.name} — ₹{totalAmount}
            </p>
            <button
              onClick={() => navigate('/my-bookings')}
              className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-lg"
            >
              View My Bookings
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleBooking}
            className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5"
          >
            <div>
              <label className="text-slate-300 text-sm">Parking Location</label>
              <div className="flex items-center gap-3 mt-2 bg-slate-900 p-4 rounded-lg">
                <MapPin className="text-indigo-400" />
                <span className="text-white">{parking.name}</span>
              </div>
            </div>

            <div>
              <label className="text-slate-300 text-sm">Select Date</label>
              <div className="flex items-center gap-3 mt-2">
                <CalendarDays className="text-indigo-400" />
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-900 text-white p-3 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 text-sm">Select Time</label>
              <div className="flex items-center gap-3 mt-2">
                <Clock className="text-indigo-400" />
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-slate-900 text-white p-3 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 text-sm">Duration (Hours)</label>
              <input
                type="number"
                min="1"
                max="12"
                required
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full mt-2 bg-slate-900 text-white p-3 rounded-lg"
              />
            </div>

            <div className="border-t border-slate-700 pt-4 flex justify-between">
              <span className="text-slate-300">Total Amount</span>
              <span className="text-white font-bold">₹{totalAmount}</span>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold"
            >
              Confirm Booking
            </button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Booking;
