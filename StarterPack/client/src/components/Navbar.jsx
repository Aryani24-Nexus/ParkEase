
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Menu } from 'lucide-react';
import Button from './Button';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-40 px-6 py-4 flex items-center justify-between shadow-lg">

      {/* Logo */}
      <div className="flex items-center space-x-3">
        {user && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-slate-300 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <Menu size={20} />
          </button>
        )}

        <Link
          to="/dashboard"
          className="text-2xl font-extrabold bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent tracking-tight"
        >
          ParkEase
        </Link>
      </div>

      {/* User Actions */}
      <div className="flex items-center space-x-4">
        {user ? (
          <>
            <Link
              to="/profile"
              className="flex items-center space-x-2 text-sm text-slate-300 hover:text-indigo-400 transition-colors"
            >
              <div className="h-9 w-9 rounded-full bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
                <UserIcon size={17} />
              </div>

              <span className="hidden sm:inline font-semibold">
                {user.name}
              </span>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center space-x-1.5 border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </>
        ) : (
          <div className="space-x-3">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-300 hover:text-indigo-400"
            >
              Login
            </Link>

            <Link to="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
