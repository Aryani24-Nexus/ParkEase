import { useNavigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

import {
  LayoutDashboard,
  MapPin,
  CarFront,
  CalendarCheck,
  QrCode,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  TrendingUp,
  CircleParking,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search
} from 'lucide-react';

const emptyForm = {
  name: '',
  address: '',
  city: 'Hyderabad',
  totalSlots: '',
  availableSlots: '',
  pricePerHour: ''
};

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };


  const [activeTab, setActiveTab] = useState('Overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Manage Slots state
  const [selectedLocation, setSelectedLocation] = useState('');
  const [parkingSlots, setParkingSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotNumber, setSlotNumber] = useState('');
  const [slotError, setSlotError] = useState('');
  const [slotSuccess, setSlotSuccess] = useState('');

  // Manage Bookings state
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState('');

  const menuItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Parking Locations', icon: MapPin },
    { name: 'Manage Slots', icon: CarFront },
  ];

  // Fetch parking locations
  const fetchLocations = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/parking');
      const fetchedLocations = response.data.data || [];
      setLocations(fetchedLocations);

      if (
        selectedLocation &&
        !fetchedLocations.some((location) => location._id === selectedLocation)
      ) {
        setSelectedLocation('');
        setParkingSlots([]);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load parking locations.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch slots
  const fetchSlots = async (locationId = selectedLocation) => {
    if (!locationId) {
      setParkingSlots([]);
      return;
    }

    setSlotsLoading(true);
    setSlotError('');

    try {
      const response = await api.get(`/slots/${locationId}`);
      setParkingSlots(response.data.data || []);
    } catch (err) {
      setSlotError(
        err.response?.data?.message || 'Unable to load parking slots.'
      );
      setParkingSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  // Fetch all bookings
  const fetchBookings = async () => {
    setBookingsLoading(true);
    setBookingsError('');

    try {
      const response = await api.get('/bookings');
      setBookings(response.data.bookings || []);
    } catch (err) {
      setBookingsError(
        err.response?.data?.message || 'Unable to load bookings.'
      );
    } finally {
      setBookingsLoading(false);
    }
  };

  // Update booking status
  const handleBookingStatusChange = async (id, status) => {
    setBookingsError('');

    try {
      await api.put(`/bookings/${id}/status`, { status });

      setBookings((previous) =>
        previous.map((booking) =>
          booking._id === id
            ? { ...booking, status }
            : booking
        )
      );

      setSuccess('Booking status updated successfully.');
    } catch (err) {
      setBookingsError(
        err.response?.data?.message || 'Unable to update booking.'
      );
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    if (activeTab === 'Manage Slots' && selectedLocation) {
      fetchSlots(selectedLocation);
    } else if (!selectedLocation) {
      setParkingSlots([]);
    }
  }, [selectedLocation, activeTab]);

  useEffect(() => {
    if (activeTab === 'Bookings') {
      fetchBookings();
    }
  }, [activeTab]);

  // Open add form
  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (location) => {
    setEditingId(location._id);
    setForm({
  name: location.name,
  address: location.address,
  city: location.city,
  totalSlots: location.totalSlots,
  availableSlots: location.availableSlots,
  pricePerHour: location.pricePerHour
});
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add or update parking location
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
  ...form,
  totalSlots: Number(form.totalSlots),
  availableSlots: Number(form.availableSlots),
  pricePerHour: Number(form.pricePerHour)
};

    if (
      !payload.name.trim() ||
      !payload.address.trim() ||
      !payload.totalSlots ||
      payload.availableSlots < 0 ||
      payload.availableSlots > payload.totalSlots ||
      payload.pricePerHour < 0
    ) {
      setError('Please enter valid parking details.');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/parking/${editingId}`, payload);
        setSuccess('Parking location updated successfully.');
      } else {
        await api.post('/parking', payload);
        setSuccess('Parking location added successfully.');
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchLocations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save parking location.'
      );
    }
  };

  // Delete parking location
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this parking location?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      await api.delete(`/parking/${id}`);
      setSuccess('Parking location deleted successfully.');

      if (selectedLocation === id) {
        setSelectedLocation('');
        setParkingSlots([]);
      }

      await fetchLocations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete parking location.'
      );
    }
  };

  // Add slot
  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSlotError('');
    setSlotSuccess('');

    const cleanSlotNumber = slotNumber.trim();

    if (!selectedLocation) {
      setSlotError('Please select a parking location.');
      return;
    }

    if (!cleanSlotNumber) {
      setSlotError('Please enter a slot number.');
      return;
    }

    try {
      await api.post(`/slots/${selectedLocation}`, {
        slotNumber: cleanSlotNumber,
        status: 'available'
      });

      setSlotNumber('');
      setSlotSuccess(`Slot ${cleanSlotNumber} added successfully.`);
      await fetchSlots(selectedLocation);
    } catch (err) {
      setSlotError(
        err.response?.data?.message || 'Unable to add parking slot.'
      );
    }
  };

  // Change slot status
  const handleSlotStatusChange = async (slotId, status) => {
    setSlotError('');
    setSlotSuccess('');

    try {
      await api.put(`/slots/${slotId}`, { status });
      setSlotSuccess('Slot status updated successfully.');
      await fetchSlots(selectedLocation);
    } catch (err) {
      setSlotError(
        err.response?.data?.message || 'Unable to update slot status.'
      );
    }
  };

  // Delete slot
  const handleDeleteSlot = async (slot) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete slot ${slot.slotNumber}?`
    );

    if (!confirmed) return;

    setSlotError('');
    setSlotSuccess('');

    try {
      await api.delete(`/slots/${slot._id}`);
      setSlotSuccess(`Slot ${slot.slotNumber} deleted successfully.`);
      await fetchSlots(selectedLocation);
    } catch (err) {
      setSlotError(
        err.response?.data?.message || 'Unable to delete parking slot.'
      );
    }
  };

  const totalLocations = locations.length;

  const totalSlots = locations.reduce(
    (sum, location) => sum + Number(location.totalSlots || 0),
    0
  );

  const availableSlots = locations.reduce(
    (sum, location) => sum + Number(location.availableSlots || 0),
    0
  );

  const occupiedSlots = totalSlots - availableSlots;

  const stats = [
    {
      title: 'Total Locations',
      value: totalLocations,
      icon: MapPin,
      color: 'bg-blue-500/10 text-blue-400'
    },
    {
      title: 'Total Parking Slots',
      value: totalSlots,
      icon: CarFront,
      color: 'bg-indigo-500/10 text-indigo-400'
    },
    {
      title: 'Available Slots',
      value: availableSlots,
      icon: CircleParking,
      color: 'bg-emerald-500/10 text-emerald-400'
    },
    {
      title: 'Occupied Slots',
      value: occupiedSlots,
      icon: CalendarCheck,
      color: 'bg-amber-500/10 text-amber-400'
    }
  ];

  const selectedLocationDetails = locations.find(
    (location) => location._id === selectedLocation
  );

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 px-6 py-7 border-b border-slate-800">
        <div className="bg-indigo-600 p-2.5 rounded-xl">
          <CircleParking size={27} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            Park<span className="text-indigo-400">Ease</span>
          </h1>
          <p className="text-xs text-slate-500">ADMIN PANEL</p>
        </div>
      </div>

      <div className="px-4 py-7">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-4">
          Main Menu
        </p>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActiveTab(item.name);
                  setSidebarOpen(false);
                  setError('');
                  setSuccess('');
                  setSlotError('');
                  setSlotSuccess('');
                  setBookingsError('');
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  activeTab === item.name
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-3 py-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">
              {user?.name || 'Admin'}
            </p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
        </div>

        <button
  onClick={handleLogout}
  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition"
>
  <LogOut size={19} />
  Logout
</button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-col fixed inset-y-0">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <aside className="fixed inset-y-0 left-0 w-72 bg-slate-900 z-50 flex flex-col lg:hidden">
          <div className="flex justify-end p-3">
            <button onClick={() => setSidebarOpen(false)}>
              <X size={22} />
            </button>
          </div>
          <SidebarContent />
        </aside>
      )}

      <main className="flex-1 lg:ml-64 min-w-0">
        <header className="h-20 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between px-5 md:px-8 sticky top-0 z-30 backdrop-blur">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden text-slate-300"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={25} />
            </button>

            <div>
              <h2 className="text-xl md:text-2xl font-bold">
                {activeTab}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                ParkEase Administration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-xl bg-slate-800 text-slate-300">
              <Bell size={20} />
            </button>
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-indigo-400">Administrator</p>
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">
          {error && (
            <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              {success}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'Overview' && (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-bold">
                  Welcome back, {user?.name}!
                </h2>
                <p className="text-slate-400 mt-2">
                  Here's what's happening with your parking system.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition"
                    >
                      <div className="flex justify-between items-center">
                        <div className={`p-3 rounded-xl ${stat.color}`}>
                          <Icon size={23} />
                        </div>
                        <TrendingUp size={18} className="text-emerald-400" />
                      </div>
                      <p className="text-slate-400 text-sm mt-5">
                        {stat.title}
                      </p>
                      <h3 className="text-3xl font-bold mt-1">
                        {stat.value}
                      </h3>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <h3 className="text-lg font-bold mb-5">Quick Actions</h3>

                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { name: 'Manage Slots', icon: CarFront },
                      { name: 'View Bookings', icon: CalendarCheck },
                      { name: 'QR Verification', icon: QrCode },
                      { name: 'Locations', icon: MapPin }
                    ].map((action) => {
                      const Icon = action.icon;

                      return (
                        <button
                          key={action.name}
                          onClick={() =>
                            setActiveTab(
                              action.name === 'View Bookings'
                                ? 'Bookings'
                                : action.name === 'Locations'
                                  ? 'Parking Locations'
                                  : action.name
                            )
                          }
                          className="bg-slate-800 hover:bg-indigo-600/20 border border-slate-700 hover:border-indigo-500/50 rounded-xl p-5 text-left transition"
                        >
                          <Icon size={24} className="text-indigo-400 mb-3" />
                          <p className="text-sm font-semibold">
                            {action.name}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <h3 className="text-lg font-bold mb-4">
                    Parking Availability
                  </h3>

                  <div className="space-y-5">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Available</span>
                        <span className="text-emerald-400">
                          {availableSlots} Slots
                        </span>
                      </div>
                      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{
                            width: `${
                              totalSlots
                                ? (availableSlots / totalSlots) * 100
                                : 0
                            }%`
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Occupied</span>
                        <span className="text-rose-400">
                          {occupiedSlots} Slots
                        </span>
                      </div>
                      <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full"
                          style={{
                            width: `${
                              totalSlots
                                ? (occupiedSlots / totalSlots) * 100
                                : 0
                            }%`
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-6">
                    Statistics are calculated from saved parking locations.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* PARKING LOCATIONS */}
          {activeTab === 'Parking Locations' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold">Parking Locations</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    Manage locations stored in MongoDB.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={fetchLocations}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700"
                  >
                    <RefreshCw size={17} />
                    Refresh
                  </button>

                  <button
                    onClick={openAddForm}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500"
                  >
                    <Plus size={18} />
                    Add Location
                  </button>
                </div>
              </div>

              {showForm && (
                <form
                  onSubmit={handleSubmit}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 mb-6"
                >
                  <h3 className="text-lg font-bold mb-5">
                    {editingId ? 'Edit Parking Location' : 'Add Parking Location'}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Parking location name"
                      required
                      className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                    />

                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Full address"
                      required
                      className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                    />

                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="City"
                      className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                    />

                    <input
                      name="totalSlots"
                      type="number"
                      min="1"
                      value={form.totalSlots}
                      onChange={handleChange}
                      placeholder="Total slots"
                      required
                      className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                    />

                    <input
                      name="availableSlots"
                      type="number"
                      min="0"
                      value={form.availableSlots}
                      onChange={handleChange}
                      placeholder="Available slots"
                      required
                      className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                    />
                    <input
  name="latitude"
  type="number"
  step="any"
  value={form.latitude}
  onChange={handleChange}
  placeholder="Latitude (example: 17.3850)"
  required
  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
/>

<input
  name="longitude"
  type="number"
  step="any"
  value={form.longitude}
  onChange={handleChange}
  placeholder="Longitude (example: 78.4867)"
  required
  className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
/>
                  </div>

                  <div className="flex gap-3 mt-5">
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold"
                    >
                      {editingId ? 'Update Location' : 'Save Location'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingId(null);
                        setForm(emptyForm);
                      }}
                      className="px-5 py-3 rounded-xl bg-slate-700 hover:bg-slate-600"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {loading ? (
                <div className="text-center py-12 text-slate-400">
                  Loading parking locations...
                </div>
              ) : locations.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                  <Search size={36} className="mx-auto text-slate-500 mb-4" />
                  <h3 className="text-lg font-bold">No Locations Found</h3>
                  <p className="text-slate-400 mt-2">
                    Add your first parking location to get started.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {locations.map((location) => (
                    <div
                      key={location._id}
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
                    >
                      <div className="flex justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-lg">
                            {location.name}
                          </h3>
                          <p className="text-sm text-slate-400 mt-1">
                            {location.address}, {location.city}
                          </p>
                        </div>

                        <span className="h-fit text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
                          {location.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-3 mt-6">
                        <div className="bg-slate-800 rounded-xl p-3">
                          <p className="text-xs text-slate-400">Total</p>
                          <p className="text-xl font-bold mt-1">
                            {location.totalSlots}
                          </p>
                        </div>

                        <div className="bg-slate-800 rounded-xl p-3">
                          <p className="text-xs text-slate-400">Available</p>
                          <p className="text-xl font-bold text-emerald-400 mt-1">
                            {location.availableSlots}
                          </p>
                        </div>

                        <div className="bg-slate-800 rounded-xl p-3">
                          <p className="text-xs text-slate-400">Per Hour</p>
                          <p className="text-xl font-bold mt-1">
                            ₹{location.pricePerHour}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-3 mt-5">
                        <button
                          onClick={() => openEditForm(location)}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(location._id)}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MANAGE SLOTS */}
          {activeTab === 'Manage Slots' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-bold">Manage Parking Slots</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Select a parking location to add, update or remove its slots.
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Select Parking Location
                </label>

                <select
                  value={selectedLocation}
                  onChange={(e) => {
                    setSelectedLocation(e.target.value);
                    setSlotError('');
                    setSlotSuccess('');
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                >
                  <option value="">Choose a parking location</option>
                  {locations.map((location) => (
                    <option key={location._id} value={location._id}>
                      {location.name} - {location.address}
                    </option>
                  ))}
                </select>

                {!loading && locations.length === 0 && (
                  <p className="text-amber-300 text-sm mt-3">
                    No parking locations found. Add a location first.
                  </p>
                )}

                {selectedLocationDetails && (
                  <div className="mt-4 p-4 rounded-xl bg-slate-800/70">
                    <p className="font-semibold">
                      {selectedLocationDetails.name}
                    </p>
                    <p className="text-sm text-slate-400 mt-1">
                      {selectedLocationDetails.address},{' '}
                      {selectedLocationDetails.city}
                    </p>
                  </div>
                )}
              </div>

              {selectedLocation && (
                <>
                  <form
                    onSubmit={handleAddSlot}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 mb-6"
                  >
                    <h3 className="font-bold text-lg mb-4">Add New Slot</h3>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        value={slotNumber}
                        onChange={(e) => setSlotNumber(e.target.value)}
                        placeholder="Enter slot number (example: P2)"
                        className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500"
                      />

                      <button
                        type="submit"
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold"
                      >
                        <Plus size={18} />
                        Add Slot
                      </button>
                    </div>
                  </form>

                  {slotError && (
                    <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
                      {slotError}
                    </div>
                  )}

                  {slotSuccess && (
                    <div className="mb-5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      {slotSuccess}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold">Parking Slots</h3>
                      <p className="text-sm text-slate-400">
                        {parkingSlots.length} slot(s) registered at this location.
                      </p>
                    </div>

                    <button
                      onClick={() => fetchSlots(selectedLocation)}
                      disabled={slotsLoading}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50"
                    >
                      <RefreshCw size={16} />
                      Refresh Slots
                    </button>
                  </div>

                  {slotsLoading ? (
                    <div className="text-center py-12 text-slate-400">
                      Loading parking slots...
                    </div>
                  ) : parkingSlots.length === 0 ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                      <CarFront
                        size={36}
                        className="mx-auto text-slate-500 mb-4"
                      />
                      <h3 className="text-lg font-bold">No Slots Found</h3>
                      <p className="text-slate-400 mt-2">
                        Add the first slot for this parking location.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {parkingSlots.map((slot) => (
                        <div
                          key={slot._id}
                          className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
                                <CarFront size={22} />
                              </div>

                              <div>
                                <p className="text-xs text-slate-400">Slot</p>
                                <h4 className="text-lg font-bold">
                                  {slot.slotNumber}
                                </h4>
                              </div>
                            </div>

                            <span
                              className={`text-xs px-3 py-1 rounded-full capitalize ${
                                slot.status === 'available'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : 'bg-rose-500/10 text-rose-400'
                              }`}
                            >
                              {slot.status}
                            </span>
                          </div>

                          <label className="block text-xs text-slate-400 mt-5 mb-2">
                            Change Status
                          </label>

                          <select
                            value={slot.status}
                            onChange={(e) =>
                              handleSlotStatusChange(slot._id, e.target.value)
                            }
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 outline-none focus:border-indigo-500"
                          >
                            <option value="available">Available</option>
                            <option value="occupied">Occupied</option>
                          </select>

                          <button
                            onClick={() => handleDeleteSlot(slot)}
                            className="w-full flex items-center justify-center gap-2 mt-3 py-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition"
                          >
                            <Trash2 size={16} />
                            Delete Slot
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {!selectedLocation && locations.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
                  Select a parking location above to view its slots.
                </div>
              )}
            </div>
          )}

          {/* BOOKINGS */}
          {activeTab === 'Bookings' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold">Manage Bookings</h2>
                  <p className="text-sm text-slate-400 mt-1">
                    View and update customer parking bookings.
                  </p>
                </div>

                <button
                  onClick={fetchBookings}
                  disabled={bookingsLoading}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50"
                >
                  <RefreshCw size={17} />
                  {bookingsLoading ? 'Refreshing...' : 'Refresh Bookings'}
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-6">
                <p className="text-sm text-slate-400">Total Bookings</p>
                <h3 className="text-3xl font-bold mt-2">
                  {bookings.length}
                </h3>
              </div>

              {bookingsError && (
                <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
                  {bookingsError}
                </div>
              )}

              {bookingsLoading ? (
                <div className="text-center py-12 text-slate-400">
                  Loading bookings...
                </div>
              ) : bookings.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                  <CalendarCheck
                    size={38}
                    className="mx-auto text-slate-500 mb-4"
                  />
                  <h3 className="text-lg font-bold">No Bookings Found</h3>
                  <p className="text-slate-400 mt-2">
                    Customer bookings will appear here.
                  </p>
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-800 text-slate-300">
                      <tr>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Location</th>
                        <th className="p-4">Slot</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Update</th>
                      </tr>
                    </thead>

                    <tbody>
                      {bookings.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-t border-slate-800 hover:bg-slate-800/40"
                        >
                          <td className="p-4">
                            <p className="font-semibold">
                              {booking.user?.name || 'N/A'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {booking.user?.email || ''}
                            </p>
                          </td>

                          <td className="p-4">
                            {booking.parkingLocation?.name || 'N/A'}
                          </td>

                          <td className="p-4">
                            {booking.slot?.slotNumber || 'N/A'}
                          </td>

                          <td className="p-4 whitespace-nowrap">
                            {booking.bookingDate
                              ? new Date(booking.bookingDate).toLocaleDateString()
                              : 'N/A'}
                          </td>

                          <td className="p-4 whitespace-nowrap">
                            ₹{booking.totalAmount ?? 0}
                          </td>

                          <td className="p-4">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs capitalize ${
                                booking.status === 'confirmed'
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : booking.status === 'cancelled'
                                    ? 'bg-red-500/10 text-red-400'
                                    : booking.status === 'completed'
                                      ? 'bg-blue-500/10 text-blue-400'
                                      : 'bg-amber-500/10 text-amber-400'
                              }`}
                            >
                              {booking.status || 'pending'}
                            </span>
                          </td>

                          <td className="p-4">
                            <select
                              value={booking.status || 'pending'}
                              onChange={(e) =>
                                handleBookingStatusChange(
                                  booking._id,
                                  e.target.value
                                )
                              }
                              className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* OTHER SECTIONS */}
          {activeTab !== 'Overview' &&
            activeTab !== 'Parking Locations' &&
            activeTab !== 'Manage Slots' &&
            activeTab !== 'Bookings' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12 text-center">
                <Search size={38} className="text-indigo-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold">{activeTab}</h3>
                <p className="text-slate-400 mt-2">
                  This section's functionality will be connected next.
                </p>
              </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
