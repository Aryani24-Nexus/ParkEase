
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  CarFront,
  MapPin,
  ShieldCheck,
  Clock3,
  ParkingCircle,
  ArrowRight
} from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const result = await login(
        formData.email,
        formData.password
      );

      if (result.success) {
        const loggedInUser = result.user;

        if (loggedInUser?.role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/find-parking', { replace: true });
        }
      } else {
        setError(result.message || 'Invalid email or password.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-6xl min-h-[650px] grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-3xl border border-slate-800 shadow-2xl">

        <div className="bg-slate-900 p-7 sm:p-10 md:p-14 flex flex-col justify-center">

          <Link to="/login" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center">
              <ParkingCircle size={29} className="text-white" />
            </div>
            <span className="text-3xl font-extrabold text-white tracking-tight">
              Park<span className="text-indigo-400">Ease</span>
            </span>
          </Link>

          <div className="mb-8">
            <p className="text-indigo-400 font-semibold text-sm uppercase tracking-widest mb-3">
              Welcome Back
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              Sign in to your account
            </h1>

            <p className="text-slate-400 mt-3 leading-relaxed">
              Find your parking space, reserve your slot and enjoy
              a smoother parking experience.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/20"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
              {!isSubmitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="text-center text-slate-400 text-sm mt-7">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-indigo-400 font-semibold hover:text-indigo-300"
            >
              Create an account
            </Link>
          </p>

          <p className="text-xs text-slate-600 text-center mt-12">
            © 2026 ParkEase. Smart Parking Management System.
          </p>
        </div>

        <div className="hidden lg:flex relative bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-950 p-12 flex-col justify-between overflow-hidden">

          <div className="absolute w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl -top-20 -right-20" />
          <div className="absolute w-72 h-72 bg-violet-400/20 rounded-full blur-3xl bottom-0 left-0" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/15 text-indigo-100 text-sm px-4 py-2 rounded-full">
              <ShieldCheck size={16} />
              Smart Parking Experience
            </span>

            <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight mt-8">
              Parking made
              <span className="block text-indigo-200">simple & smart.</span>
            </h2>

            <p className="text-indigo-100/80 mt-5 max-w-md leading-relaxed">
              Discover parking locations across Hyderabad, check
              demo slot availability and manage your reservations
              from one place.
            </p>
          </div>

          <div className="relative z-10 my-10">
            <div className="bg-slate-950/40 backdrop-blur-md border border-white/15 rounded-3xl p-7 shadow-2xl">

              <div className="flex items-center justify-between mb-7">
                <div>
                  <p className="text-indigo-200 text-sm">Parking overview</p>
                  <h3 className="text-white text-xl font-bold mt-1">
                    Your space awaits
                  </h3>
                </div>
                <ParkingCircle size={38} className="text-indigo-200" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6].map((slot) => (
                  <div
                    key={slot}
                    className={`h-24 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                      slot === 2 || slot === 5
                        ? 'bg-rose-400/10 border-rose-300/30'
                        : 'bg-emerald-400/10 border-emerald-300/30'
                    }`}
                  >
                    <CarFront
                      size={27}
                      className={
                        slot === 2 || slot === 5
                          ? 'text-rose-300'
                          : 'text-emerald-300'
                      }
                    />
                    <span className="text-xs text-white/80">
                      Slot {slot}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center mt-6 text-sm">
                <span className="flex items-center gap-2 text-indigo-100">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  Available
                </span>
                <span className="flex items-center gap-2 text-indigo-100">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  Occupied
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-4">
            <div className="text-indigo-100">
              <MapPin size={22} className="mb-2" />
              <p className="font-semibold text-sm">Find Locations</p>
              <p className="text-xs text-indigo-200/70 mt-1">Explore parking</p>
            </div>

            <div className="text-indigo-100">
              <Clock3 size={22} className="mb-2" />
              <p className="font-semibold text-sm">Save Time</p>
              <p className="text-xs text-indigo-200/70 mt-1">Plan your visit</p>
            </div>

            <div className="text-indigo-100">
              <ShieldCheck size={22} className="mb-2" />
              <p className="font-semibold text-sm">Easy Booking</p>
              <p className="text-xs text-indigo-200/70 mt-1">Manage reservations</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Login;
