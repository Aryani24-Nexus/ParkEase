
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../services/api';

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png'
});

// Move map when a place is searched
const MapController = ({ place }) => {
  const map = useMap();

  useEffect(() => {
    if (place) {
      map.flyTo(
        [Number(place.lat), Number(place.lon)],
        15,
        { duration: 1.5 }
      );
    }
  }, [place, map]);

  return null;
};

const ParkingMap = () => {
  const navigate = useNavigate();

  const [locations, setLocations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Fetch parking locations
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/parking');
        setLocations(response.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load parking locations.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  // Search places using OpenStreetMap
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!query.trim()) return;

    try {
      setSearching(true);
      setSearchError('');

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
      );

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const results = await response.json();

      if (results.length === 0) {
        setSearchError('Place not found. Try another name.');
        return;
      }

      setSearchResult(results[0]);
    } catch (err) {
      setSearchError('Unable to search. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  // Check valid parking coordinates
  const validLocations = locations.filter((location) => {
    const lat = Number(location.latitude);
    const lng = Number(location.longitude);

    return (
      location.latitude !== null &&
      location.latitude !== undefined &&
      location.longitude !== null &&
      location.longitude !== undefined &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  });

  // Continue to booking
  const handleContinue = () => {
    if (!selected) {
      setError('Please select a parking location.');
      return;
    }

    localStorage.setItem(
      'parkEaseSelectedLocation',
      JSON.stringify(selected)
    );

    navigate('/dashboard', {
      state: { selectedLocation: selected }
    });
  };

  return (
    <div className="w-full min-w-0 max-w-full p-4 md:p-6 overflow-hidden">

      {/* PAGE HEADING */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Explore Parking Locations
        </h2>

        <p className="text-gray-500 mt-1">
          Search places and find available parking nearby.
        </p>
      </div>

      {error && (
        <p className="text-red-500 mb-4">{error}</p>
      )}

      {loading ? (
        <p className="text-center py-10">
          Loading parking locations...
        </p>
      ) : (
        <>
          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearch}
            className="w-full max-w-xl flex gap-2 mb-4"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Charminar, malls, railway station..."
              className="flex-1 min-w-0 border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={searching}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-lg font-medium disabled:bg-gray-400"
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>

          {searchError && (
            <p className="text-red-500 text-sm mb-3">
              {searchError}
            </p>
          )}

          {searchResult && (
            <p className="text-green-700 text-sm mb-3">
              Showing: {searchResult.display_name}
            </p>
          )}

          {/* MAP CONTAINER */}
          <div
            className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-gray-200 mb-7"
            style={{ height: '400px' }}
          >
            <MapContainer
              center={[17.385, 78.4867]}
              zoom={11}
              scrollWheelZoom={true}
              style={{
                height: '100%',
                width: '100%',
                maxWidth: '100%'
              }}
            >
              <MapController place={searchResult} />

              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* PARKING MARKERS */}
              {validLocations.map((location) => (
                <Marker
                  key={location._id}
                  position={[
                    Number(location.latitude),
                    Number(location.longitude)
                  ]}
                >
                  <Popup>
                    <div>
                      <strong>{location.name}</strong>

                      <p>{location.address}</p>

                      <p>
                        Available: {location.availableSlots}
                      </p>

                      <button
                        onClick={() => {
                          setSelected(location);
                          setError('');
                        }}
                        className="text-blue-600 font-semibold mt-2"
                      >
                        Select Parking
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          {validLocations.length === 0 && locations.length > 0 && (
            <p className="text-orange-600 text-sm mb-5">
              Parking coordinates are missing. Add valid latitude
              and longitude values in Admin Dashboard.
            </p>
          )}

          {/* PARKING LOCATIONS */}
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Available Parking Locations
            </h2>

            <p className="text-gray-500 text-sm mt-1">
              Select a parking location to continue.
            </p>
          </div>

          {locations.length === 0 ? (
            <p className="text-gray-500 py-5">
              No parking locations available.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {locations.map((location) => (
                <div
                  key={location._id}
                  onClick={() => {
                    setSelected(location);
                    setError('');
                  }}
                  className={`border rounded-xl p-5 cursor-pointer transition-all ${
                    selected?._id === location._id
                      ? 'border-blue-600 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-blue-400 hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">

                    <h3 className="text-lg font-semibold text-gray-900">
                      {location.name}
                    </h3>

                    {selected?._id === location._id && (
                      <span className="text-blue-600 text-sm font-semibold">
                        Selected
                      </span>
                    )}
                  </div>

                  <p className="text-gray-500 text-sm mt-2">
                    {location.address}
                  </p>

                  <p className="text-gray-500 text-sm mt-1">
                    {location.city}
                  </p>

                  <div className="flex justify-between mt-5 text-sm">
                    <span>
                      Total slots: {location.totalSlots}
                    </span>

                    <span className="text-green-600 font-medium">
                      Available: {location.availableSlots}
                    </span>
                  </div>

                  <p className="font-semibold mt-3 text-gray-900">
                    ₹{location.pricePerHour} / hour
                  </p>
                </div>
              ))}

            </div>
          )}

          {/* CONTINUE BUTTON */}
          <button
            onClick={handleContinue}
            disabled={!selected}
            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-lg font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </>
      )}
    </div>
  );
};

export default ParkingMap;
