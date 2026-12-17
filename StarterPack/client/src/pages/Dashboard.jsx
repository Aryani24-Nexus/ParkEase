
import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import parkingLocations from '../data/parkingLocations';
import {
  CarFront,
  MapPin,
  CalendarDays,
  Bell,
  Settings,
  ParkingCircle,
  CheckCircle2
} from 'lucide-react';

const zones = ['A', 'B', 'C', 'D'];

const getSavedLocation = () => {
  try {
    return JSON.parse(localStorage.getItem('parkEaseSelectedLocation'));
  } catch {
    return null;
  }
};

const getSavedBookings = () => {
  try {
    return JSON.parse(localStorage.getItem('parkEaseBookings')) || [];
  } catch {
    return [];
  }
};

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const Dashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const selectedLocation =
    location.state?.selectedLocation ||
    getSavedLocation() ||
    parkingLocations[0];

  const [activeZone, setActiveZone] = useState('A');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [date, setDate] = useState('');
  const [arrival, setArrival] = useState('10:00');
  const [exit, setExit] = useState('12:00');
  const [bookings, setBookings] = useState(getSavedBookings);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  const totalSlots = selectedLocation.totalSlots;
  const baseAvailable = selectedLocation.availableSlots;

  // Generate slots based on the selected parking location.
  const slots = useMemo(() => {
    return Array.from({ length: totalSlots }, (_, index) => {
      const zone = zones[index % 4];
      const slotNumber = Math.floor(index / 4) + 1;
      const id = `${zone}${slotNumber}`;

      const alreadyBooked = bookings.some(
        booking =>
          booking.locationId === selectedLocation.id &&
          booking.slot === id &&
          booking.status !== 'Cancelled'
      );

      const initiallyOccupied = index >= baseAvailable;

      return {
        id,
        zone,
        status:
          initiallyOccupied || alreadyBooked
            ? 'occupied'
            : 'available'
      };
    });
  }, [totalSlots, baseAvailable, bookings, selectedLocation.id]);

  const zoneSlots = slots.filter(slot => slot.zone === activeZone);

  const availableCount = slots.filter(
    slot => slot.status === 'available'
  ).length;

  const zoneAvailable = zoneSlots.filter(
    slot => slot.status === 'available'
  ).length;

  const duration =
    (new Date(`1970-01-01T${exit}`) -
      new Date(`1970-01-01T${arrival}`)) /
    (1000 * 60 * 60);

  const amount =
    duration > 0 ? duration * selectedLocation.price : 0;

  const handleBooking = () => {
    setError('');

    if (!selectedSlot) {
      setError('Please select an available parking slot.');
      return;
    }

    if (!date) {
      setError('Please select your parking date.');
      return;
    }

    if (exit <= arrival) {
      setError('Exit time must be later than arrival time.');
      return;
    }

    const booking = {
      id: `PK${Date.now()}`,
      location: selectedLocation.name,
      locationId: selectedLocation.id,
      zone: `Zone ${activeZone}`,
      slot: selectedSlot,
      date,
      arrival,
      exit,
      amount,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    const updatedBookings = [...bookings, booking];

    localStorage.setItem(
      'parkEaseBookings',
      JSON.stringify(updatedBookings)
    );

    localStorage.setItem(
      'parkEaseSelectedLocation',
      JSON.stringify(selectedLocation)
    );

    setBookings(updatedBookings);
    setConfirmation(booking);
    setSelectedSlot(null);
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-100 text-slate-800 -m-6 md:-m-8 p-5 md:p-8">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">ParkEase</h1>
            <p className="text-slate-500 mt-1">
              Smart Parking Management Dashboard
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-3 bg-white rounded-xl shadow-sm">
              <Bell size={20} />
            </button>
            <button className="p-3 bg-white rounded-xl shadow-sm">
              <Settings size={20} />
            </button>
            <div className="bg-white px-4 py-3 rounded-xl shadow-sm font-medium">
              {user?.name || 'User'}
            </div>
          </div>
        </div>

        {/* Location information */}
        <div className="bg-white rounded-2xl p-5 shadow-sm mb-6 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-50 p-3 rounded-xl">
              <MapPin className="text-indigo-600" size={25} />
            </div>
            <div>
              <p className="text-sm text-slate-500">
                Selected Parking Location
              </p>
              <h2 className="text-xl font-bold">
                {selectedLocation.name}
              </h2>
              <p className="text-sm text-slate-500">
                {selectedLocation.area}, Hyderabad
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/find-parking')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold"
          >
            Change Location
          </button>
        </div>

        {/* Booking confirmation */}
        {confirmation && (
          <div className="bg-white border border-emerald-200 rounded-2xl p-6 shadow-sm mb-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="text-emerald-600" size={32} />
              <div>
                <h2 className="text-xl font-bold text-emerald-700">
                  Booking Confirmed!
                </h2>
                <p className="text-sm text-slate-500">
                  Your booking has been saved.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-sm text-slate-500">Location</p>
                <p className="font-bold">{confirmation.location}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-sm text-slate-500">Zone & Slot</p>
                <p className="font-bold">
                  {confirmation.zone} - {confirmation.slot}
                </p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-sm text-slate-500">Date</p>
                <p className="font-bold">{confirmation.date}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-sm text-slate-500">Amount</p>
                <p className="font-bold">₹{confirmation.amount}</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/my-bookings')}
              className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold"
            >
              View My Bookings
            </button>
          </div>
        )}

        {/* Main dashboard */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

          {/* Parking slots */}
          <div className="xl:col-span-2 bg-white rounded-2xl p-5 md:p-7 shadow-sm">
            <div className="flex justify-between items-center gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  {selectedLocation.name}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Select a zone and choose an available slot.
                </p>
              </div>
              <ParkingCircle className="text-indigo-600" size={30} />
            </div>

            {/* Zones */}
            <div className="grid grid-cols-4 gap-3 mt-6">
              {zones.map(zone => (
                <button
                  key={zone}
                  onClick={() => {
                    setActiveZone(zone);
                    setSelectedSlot(null);
                  }}
                  className={`py-3 rounded-xl font-semibold ${
                    activeZone === zone
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Zone {zone}
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-5 mt-6 text-sm">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                Available
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                Occupied
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                Selected
              </span>
            </div>

            {/* Slots */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mt-6">
              {zoneSlots.map(slot => {
                const isSelected = selectedSlot === slot.id;
                const isOccupied = slot.status === 'occupied';

                return (
                  <button
                    key={slot.id}
                    disabled={isOccupied}
                    onClick={() => setSelectedSlot(slot.id)}
                    className={`min-h-24 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition ${
                      isSelected
                        ? 'border-amber-400 bg-amber-50 text-amber-700'
                        : isOccupied
                          ? 'border-rose-100 bg-rose-50 text-rose-500 cursor-not-allowed'
                          : 'border-emerald-100 bg-emerald-50 text-emerald-600 hover:border-emerald-400'
                    }`}
                  >
                    <CarFront size={25} />
                    <span className="font-bold">{slot.id}</span>
                    <span className="text-xs">
                      {isSelected
                        ? 'Selected'
                        : isOccupied
                          ? 'Occupied'
                          : 'Available'}
                    </span>
                  </button>
                );
              })}
            </div>

            {zoneSlots.length === 0 && (
              <p className="text-slate-500 text-center py-8">
                No slots available in this zone.
              </p>
            )}

            {selectedSlot && (
              <div className="mt-5 bg-amber-50 text-amber-800 p-4 rounded-xl">
                Selected parking slot: <strong>{selectedSlot}</strong>
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="space-y-6">

            {/* Overview */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold">Parking Overview</h2>
              <p className="text-sm text-slate-500 mt-1">
                {selectedLocation.area} availability
              </p>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <p className="text-sm text-slate-500">Total Slots</p>
                  <h3 className="text-3xl font-bold">{totalSlots}</h3>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Available</p>
                  <h3 className="text-3xl font-bold text-emerald-600">
                    {availableCount}
                  </h3>
                </div>
              </div>

              <div className="w-full h-3 bg-rose-100 rounded-full mt-6 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{
                    width: `${totalSlots ? (availableCount / totalSlots) * 100 : 0}%`
                  }}
                />
              </div>

              <p className="text-xs text-slate-500 mt-3">
                Zone {activeZone}: {zoneAvailable} available slots
              </p>
            </div>

            {/* Booking form */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold">Book Your Parking</h2>
              <p className="text-sm text-slate-500 mt-1">
                Choose your parking schedule.
              </p>

              <label className="block text-sm font-medium mt-5 mb-2">
                Date
              </label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3">
                <CalendarDays size={18} className="text-slate-400" />
                <input
                  type="date"
                  min={getToday()}
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full p-3 outline-none bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Arrival
                  </label>
                  <input
                    type="time"
                    value={arrival}
                    onChange={e => setArrival(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Exit
                  </label>
                  <input
                    type="time"
                    value={exit}
                    onChange={e => setExit(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 bg-slate-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Selected Slot</span>
                  <strong>{selectedSlot || 'Not selected'}</strong>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Price per hour</span>
                  <strong>₹{selectedLocation.price}</strong>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Estimated Amount</span>
                  <strong>₹{amount > 0 ? amount : 0}</strong>
                </div>
              </div>

              {error && (
                <p className="text-sm text-rose-600 mt-3">{error}</p>
              )}

              <button
                onClick={handleBooking}
                disabled={!selectedSlot || !date || exit <= arrival}
                className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl"
              >
                Confirm Booking
              </button>
            </div>

            {/* Location */}
            <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-3">
              <MapPin className="text-indigo-600" size={25} />
              <div>
                <p className="font-semibold">{selectedLocation.name}</p>
                <p className="text-xs text-slate-500">
                  {selectedLocation.area}, Hyderabad
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400 mt-6">
          Demo parking data. Availability is sample data and is not connected to physical parking sensors.
        </p>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
