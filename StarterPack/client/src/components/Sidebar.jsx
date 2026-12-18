
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  MapPin,
  CalendarCheck,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();

  const links = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Find Parking', path: '/find-parking', icon: MapPin },
  { name: 'My Bookings', path: '/my-bookings', icon: CalendarCheck },
  { name: 'Profile', path: '/profile', icon: User },

  ...(user?.role === 'admin'
    ? [
        {
          name: 'Manage Bookings',
          path: '/admin/bookings',
          icon: CalendarCheck
        }
      ]
    : [])
];

  return (
    <aside
      className={`fixed md:sticky top-[73px] left-0
        h-[calc(100vh-73px)] w-64
        bg-slate-900 border-r border-slate-700
        shadow-xl transition-transform duration-300
        z-30 md:translate-x-0
        ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
    >
      <div className="p-6 flex flex-col h-full justify-between">

        <div className="space-y-8">

          {/* Navigation */}
          <div>
            <span className="text-xs font-bold text-slate-400
              uppercase tracking-widest px-3 block mb-5">
              ParkEase Menu
            </span>

            <nav className="space-y-2">
              {links.map((link) => {
                const Icon = link.icon;

                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 px-4 py-3
                      rounded-xl text-sm font-medium transition-all
                      ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon size={19} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* User Details */}
          {user && (
            <div>
              <span className="text-xs font-bold text-slate-400
                uppercase tracking-widest px-3 block mb-4">
                User Details
              </span>

              <div className="px-3 space-y-2">
                <p className="text-sm text-white font-semibold">
                  {user.name}
                </p>

                <p className="text-xs text-slate-400 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="border-t border-slate-700 pt-5">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-2 text-xs
              text-slate-400 hover:text-white transition-colors px-3"
          >
            <HelpCircle size={15} />
            <span>Help & Documentation</span>
          </a>
        </div>

      </div>
    </aside>
  );
};

export default Sidebar;
