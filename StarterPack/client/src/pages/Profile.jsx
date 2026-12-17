
import React from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { User, Mail, CalendarDays, ShieldCheck } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  const registeredDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Not available';

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Page Heading */}
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            My Account
          </h1>
          <p className="text-slate-500 mt-2">
            Manage your personal profile details.
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

          {/* Profile Header */}
          <div className="bg-slate-900 p-8">
            <div className="flex items-center gap-5">
              <div className="h-20 w-20 rounded-full bg-indigo-500
                flex items-center justify-center text-white text-3xl font-bold">
                {user?.name ? user.name[0].toUpperCase() : 'U'}
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white">
                  {user?.name || 'User'}
                </h2>
                <p className="text-slate-300 mt-1">
                  ParkEase Member
                </p>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="p-6 md:p-8 space-y-6">

            <h3 className="text-lg font-bold text-slate-800">
              Account Information
            </h3>

            {/* Account ID */}
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="h-11 w-11 rounded-lg bg-indigo-100
                flex items-center justify-center text-indigo-600">
                <ShieldCheck size={21} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Account ID
                </p>
                <p className="text-sm text-slate-800 font-mono break-all mt-1">
                  {user?._id || 'Not available'}
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="h-11 w-11 rounded-lg bg-blue-100
                flex items-center justify-center text-blue-600">
                <Mail size={21} />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Email Address
                </p>
                <p className="text-sm text-slate-800 font-medium mt-1">
                  {user?.email || 'Not available'}
                </p>
              </div>
            </div>

            {/* Registered Date */}
            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="h-11 w-11 rounded-lg bg-emerald-100
                flex items-center justify-center text-emerald-600">
                <CalendarDays size={21} />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Registered On
                </p>
                <p className="text-sm text-slate-800 font-medium mt-1">
                  {registeredDate}
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Profile;
