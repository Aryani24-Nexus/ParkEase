
import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Top Navigation */}
      <Navbar onToggleSidebar={toggleSidebar} />

      <div className="flex min-h-[calc(100vh-73px)] relative">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} />

        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            onClick={toggleSidebar}
            className="fixed inset-0 bg-slate-950/50 z-20 md:hidden"
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
