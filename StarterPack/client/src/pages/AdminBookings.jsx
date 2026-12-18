
import React, { useEffect, useState } from 'react';
import api from '../services/api';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/bookings');
      setBookings(data.bookings || []);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load bookings'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === id ? { ...booking, status } : booking
        )
      );
    } catch (err) {
      alert(
        err.response?.data?.message || 'Failed to update booking status'
      );
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700'
  };

  if (loading) {
    return <div className="p-6">Loading bookings...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Manage Bookings
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            View and manage all parking reservations.
          </p>
        </div>

        <button
          onClick={fetchBookings}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <p className="text-sm text-slate-500">Total Bookings</p>
        <h2 className="text-3xl font-bold mt-1">{bookings.length}</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Parking Location</th>
              <th className="p-4">Slot</th>
              <th className="p-4">Date</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4">Update Status</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id} className="border-t">
                <td className="p-4">
                  {booking.user?.name || 'Unknown'}
                  <div className="text-xs text-slate-500">
                    {booking.user?.email}
                  </div>
                </td>

                <td className="p-4">
                  {booking.parkingLocation?.name || 'N/A'}
                </td>

                <td className="p-4">
                  {booking.slot?.slotNumber || booking.slot?._id || 'N/A'}
                </td>

                <td className="p-4">
                  {booking.bookingDate
                    ? new Date(booking.bookingDate).toLocaleDateString()
                    : 'N/A'}
                </td>

                <td className="p-4">₹{booking.totalAmount}</td>

                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      statusColors[booking.status] ||
                      'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {booking.status}
                  </span>
                </td>

                <td className="p-4">
                  <select
                    value={booking.status}
                    onChange={(e) =>
                      updateStatus(booking._id, e.target.value)
                    }
                    className="border rounded-lg px-2 py-2"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}

            {bookings.length === 0 && (
              <tr>
                <td colSpan="7" className="p-8 text-center text-slate-500">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBookings;
