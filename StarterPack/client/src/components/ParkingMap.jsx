
import React, { useState } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { MapPin, CarFront, ArrowRight } from 'lucide-react';
import parkingLocations from '../data/parkingLocations';

const MapController = ({ selected }) => {
  const map = useMap();

  React.useEffect(() => {
    if (selected) {
      map.flyTo(selected.position, 15, { duration: 1 });
    }
  }, [selected, map]);

  return null;
};

const ParkingMap = () => {
  const [selected, setSelected] = useState(parkingLocations[0]);
  const navigate = useNavigate();

 
const handleContinue = () => {
  localStorage.setItem(
    'parkEaseSelectedLocation',
    JSON.stringify(selected)
  );

  navigate('/dashboard', {
    state: { selectedLocation: selected }
  });
};


  return (
    <div className="space-y-6">

      {/* Parking Location Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {parkingLocations.map((place) => (
          <button
            key={place.id}
            onClick={() => setSelected(place)}
            className={`text-left p-5 rounded-2xl border-2 transition-all ${
              selected?.id === place.id
                ? 'border-indigo-500 bg-indigo-50 shadow-md'
                : 'border-slate-200 bg-white hover:border-indigo-300'
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-slate-800">
                  {place.name}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {place.area}, Hyderabad
                </p>
              </div>
              <MapPin
                className={
                  selected?.id === place.id
                    ? 'text-indigo-600'
                    : 'text-slate-400'
                }
              />
            </div>

            <div className="flex justify-between mt-5 text-sm">
              <span className="text-emerald-600 font-semibold">
                {place.availableSlots} slots available
              </span>
              <span className="font-bold text-slate-700">
                ₹{place.price}/hour
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Map */}
      <div className="bg-white p-3 rounded-2xl shadow-sm">
        <MapContainer
          center={[17.3850, 78.4867]}
          zoom={12}
          scrollWheelZoom={true}
          style={{
            height: '450px',
            width: '100%',
            borderRadius: '14px',
            zIndex: 1
          }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController selected={selected} />

          {parkingLocations.map((place) => (
            <CircleMarker
              key={place.id}
              center={place.position}
              radius={selected?.id === place.id ? 12 : 9}
              pathOptions={{
                color: '#ffffff',
                fillColor:
                  selected?.id === place.id ? '#4f46e5' : '#10b981',
                fillOpacity: 1,
                weight: 3
              }}
              eventHandlers={{
                click: () => setSelected(place)
              }}
            >
              <Popup>
                <strong>{place.name}</strong>
                <p>{place.availableSlots} available slots</p>
                <p>₹{place.price}/hour</p>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      {/* Selected Location */}
      {selected && (
        <div className="bg-white border border-indigo-100 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div>
              <p className="text-sm text-slate-500">
                Selected Parking Location
              </p>
              <h2 className="text-xl font-bold text-slate-800 mt-1">
                {selected.name}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {selected.availableSlots} slots available · ₹{selected.price}/hour
              </p>
            </div>

            <button
              onClick={handleContinue}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl"
            >
              Continue
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      <p className="text-xs text-slate-400">
        Demo parking locations and availability. Map data is provided by OpenStreetMap.
      </p>
    </div>
  );
};

export default ParkingMap;
