
import React from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import ParkingMap from '../components/ParkingMap';

const FindParking = () => {
  return (
    <DashboardLayout>
      <div className="min-h-screen bg-slate-100 text-slate-800 -m-6 md:-m-8 p-5 md:p-8 space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Find Parking
          </h1>
          <p className="text-slate-500 mt-2">
            Discover and select parking locations across Hyderabad.
          </p>
        </div>

        <ParkingMap />

      </div>
    </DashboardLayout>
  );
};

export default FindParking;
